import argparse
import json
import re
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

try:
    import pdfplumber
except ImportError as exc:
    raise SystemExit('pdfplumber is required to extract this PDF.') from exc


COLORS = ['emerald', 'indigo', 'rose', 'amber', 'sky', 'violet']

ICON_RULES = [
    ('phong ngu', '🛏️'),
    ('nha bep', '🍳'),
    ('hanh dong', '🏃'),
    ('hoat dong', '🏃'),
    ('gia dinh', '👨‍👩‍👧'),
    ('dong vat', '🐾'),
    ('truong hoc', '🏫'),
    ('hoc tap', '📚'),
    ('do dung hoc tap', '✏️'),
    ('cong viec', '💼'),
    ('nghe nghiep', '🧑‍💼'),
    ('ngan hang', '🏦'),
    ('mua sam', '🛒'),
    ('the thao', '🏅'),
    ('du lich', '🧳'),
    ('san bay', '✈️'),
    ('suc khoe', '🩺'),
    ('benh vien', '🏥'),
    ('mau sac', '🎨'),
    ('thoi tiet', '⛅'),
    ('rau', '🥦'),
    ('trai cay', '🍎'),
    ('do uong', '🥤'),
    ('hoa', '🌸'),
    ('quoc gia', '🌍'),
    ('hai san', '🦐'),
    ('may tinh', '💻'),
    ('giao thong', '🚌'),
    ('cam xuc', '🙂'),
    ('tinh cach', '🧠'),
    ('quan ao', '👕'),
    ('co the', '🧍'),
    ('nha hang', '🍽️'),
    ('khach san', '🏨')
]


def normalize_ascii(value):
    value = unicodedata.normalize('NFD', value)
    value = ''.join(char for char in value if unicodedata.category(char) != 'Mn')
    value = value.replace('đ', 'd').replace('Đ', 'D')
    return value


def slugify(value):
    value = normalize_ascii(value).lower()
    value = re.sub(r'[^a-z0-9]+', '-', value)
    return value.strip('-') or 'item'


def clean(value):
    return ' '.join(str(value or '').split())


def short_topic_name(name_vi):
    prefix = 'Từ vựng về '
    if name_vi.startswith(prefix):
      return name_vi[len(prefix):].strip().capitalize()
    return name_vi


def topic_icon(name_vi):
    normalized = slugify(name_vi).replace('-', ' ')
    for keyword, icon in ICON_RULES:
        if re.search(rf'(^| ){re.escape(keyword)}($| )', normalized):
            return icon
    return '📚'


def group_lines(words, tolerance=3):
    lines = []
    for word in sorted(words, key=lambda item: (item['top'], item['x0'])):
        if not lines or abs(lines[-1]['top'] - word['top']) > tolerance:
            lines.append({'top': word['top'], 'words': [word]})
        else:
            lines[-1]['words'].append(word)
            lines[-1]['top'] = sum(item['top'] for item in lines[-1]['words']) / len(lines[-1]['words'])

    for line in lines:
        line['words'].sort(key=lambda item: item['x0'])
        line['text'] = ' '.join(item['text'] for item in line['words'])

    return lines


def column_name(x0):
    if x0 < 185:
        return 'word'
    if x0 < 300:
        return 'partOfSpeech'
    if x0 < 425:
        return 'ipa'
    return 'meaningVi'


def extract_rows(pdf_path):
    rows = []
    topics = {}
    current_topic = None

    with pdfplumber.open(str(pdf_path)) as pdf:
        for page_index, page in enumerate(pdf.pages):
            if page_index < 3:
                continue

            words = page.extract_words(
                x_tolerance=1,
                y_tolerance=3,
                keep_blank_chars=False,
                use_text_flow=False
            )
            lines = group_lines(words)
            headings = []

            for line in lines:
                match = re.match(r'^([0-9]+)[.] (.+)$', line['text'])
                if match and line['top'] < page.height - 80 and len(match.group(2).split()) >= 3:
                    order = int(match.group(1))
                    name_vi = clean(match.group(2))
                    topic_id = f'topic-{order:03d}-{slugify(short_topic_name(name_vi))}'
                    current_topic = {
                        'id': topic_id,
                        'order': order,
                        'name': short_topic_name(name_vi),
                        'nameVi': name_vi,
                        'description': f'Danh sách {name_vi.lower()} từ nguồn PDF Oxford theo chủ đề.',
                        'icon': topic_icon(name_vi),
                        'color': COLORS[(order - 1) % len(COLORS)],
                        'sourcePage': page_index + 1,
                        'top': line['top']
                    }
                    topics[order] = current_topic
                    headings.append(current_topic)

            headings.sort(key=lambda item: item['top'])
            row_tops = []

            for line in lines:
                columns = {column_name(word['x0']) for word in line['words']}
                if {'word', 'partOfSpeech'}.issubset(columns) and not re.match(r'^([0-9]+)[.] ', line['text']):
                    if line['top'] > 120:
                        row_tops.append(line['top'])

            page_rows = []
            for row_top in sorted(row_tops):
                topic = current_topic
                for heading in headings:
                    if heading['top'] <= row_top:
                        topic = heading
                if topic:
                    page_rows.append({
                        'top': row_top,
                        'topic': topic,
                        'cells': {'word': [], 'partOfSpeech': [], 'ipa': [], 'meaningVi': []}
                    })

            if not page_rows:
                continue

            for word in words:
                if word['top'] < 120 or word['top'] > page.height - 45:
                    continue

                nearest = min(page_rows, key=lambda row: abs(row['top'] - word['top']))
                if abs(nearest['top'] - word['top']) <= 18:
                    nearest['cells'][column_name(word['x0'])].append((word['top'], word['x0'], word['text']))

            for page_row in page_rows:
                cells = {}
                for cell_name, tokens in page_row['cells'].items():
                    ordered_tokens = sorted(tokens, key=lambda item: (item[0], item[1]))
                    cells[cell_name] = clean(' '.join(item[2] for item in ordered_tokens))

                if not cells['word'] or not cells['partOfSpeech'] or not cells['meaningVi']:
                    continue
                if cells['word'].lower() in {'từ vựng', 'từvựng'}:
                    continue
                if cells['partOfSpeech'].lower() in {'từ loại', 'từloại'}:
                    continue

                topic = page_row['topic']
                word_slug = slugify(cells['word'])
                rows.append({
                    'id': f'{topic["id"]}-{word_slug}',
                    'topicId': topic['id'],
                    'topicOrder': topic['order'],
                    'word': cells['word'],
                    'ipa': cells['ipa'],
                    'meaningVi': cells['meaningVi'],
                    'example': '',
                    'partOfSpeech': cells['partOfSpeech'].replace(' .', '.').replace('. ', '. '),
                    'image': topic['icon'],
                    'sourcePage': page_index + 1,
                    'sourceRef': f'oxford-pdf:p{page_index + 1}:{word_slug}'
                })

    return list(sorted(topics.values(), key=lambda item: item['order'])), rows


def write_json(path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description='Extract Oxford topic vocabulary PDF into project JSON.')
    parser.add_argument('--pdf', required=True, help='Path to the source PDF.')
    parser.add_argument('--out', required=True, help='Output JSON path.')
    parser.add_argument('--frontend-out', help='Optional frontend JSON copy path.')
    args = parser.parse_args()

    pdf_path = Path(args.pdf)
    topics, entries = extract_rows(pdf_path)
    topic_payload = [{key: value for key, value in topic.items() if key != 'top'} for topic in topics]
    payload = {
        'source': {
            'name': pdf_path.name,
            'type': 'oxford-topic-pdf',
            'extractedAt': datetime.now(timezone.utc).isoformat(),
            'topicCount': len(topic_payload),
            'entryCount': len(entries)
        },
        'topics': topic_payload,
        'entries': entries
    }

    write_json(Path(args.out), payload)
    if args.frontend_out:
        write_json(Path(args.frontend_out), payload)

    print(f'Extracted {len(entries)} entries across {len(topic_payload)} topics.')


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print(f'Failed to extract PDF: {error}', file=sys.stderr)
        raise
