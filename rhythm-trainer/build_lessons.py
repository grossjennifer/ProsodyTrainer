#!/usr/bin/env python3
"""
build_lessons.py: regenerate rhythm-trainer/lessons.js from the Qualtrics export.

    python3 rhythm-trainer/build_lessons.py path/to/Rhythm_Trainer.qsf

The .qsf is the source of truth for every word, item, correct answer and
score. This script copies it rather than retyping it, and checks itself
against the export as it goes:
  * every scored item has exactly one correct option;
  * every "Correct!" / "Not quite" feedback page in the survey shows exactly
    the two options of the item it follows, so the page can rebuild those
    feedback screens from the item instead of storing 140 copies.

Deliberate departures from the survey are listed in EDITS, DROPPED and
restructure() below,
and each one is asserted by test_rhythm_trainer.js.
"""
import html as htmlmod
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

# Speech-bubble text of each Prosody Pup cartoon, read from the images.
# The survey's own alt text was the upload file name ("Wors", "Screen shot ...").
IMAGES = {
    'QID203': ('pup-hi.webp', 'Prosody Pup says: Hi, my name is Prosody Pup.'),
    'QID1042': ('pup-hi.webp', 'Prosody Pup says: Hi, my name is Prosody Pup.'),
    'QID206': ('pup-catching-on.webp', 'Prosody Pup says: Catching on?'),
    'QID207': ('pup-ready.webp', 'Prosody Pup says: Ready?!'),
    'QID221': ('pup-keep-wagging.webp', 'Prosody Pup says: Keep wagging on!'),
    'QID145': ('pup-w-s-or-s-w.webp', 'Prosody Pup wonders: w-S or S-w?'),
    'QID343': ('pup-one-step.webp', 'Prosody Pup says: One step at a time.'),
    'QID351': ('pup-hows-it-going.webp', 'Prosody Pup says: How’s it going?'),
    'QID349': ('pup-w-w-s-or-s-w-w.webp', 'Prosody Pup wonders: w-w-S or S-w-w?'),
    'QID355': ('pup-over-halfway.webp', 'Prosody Pup says: You’re over halfway!'),
    'QID357': ('pup-hear-that-beat.webp', 'Prosody Pup says: Do you hear that beat?'),
    'QID359': ('pup-keep-going.webp', 'Prosody Pup says: Gotta keep going!'),
    'QID378': ('pup-checking-in.webp', 'Prosody Pup says: Just checking in!'),
    'QID383': ('pup-not-so-hard.webp', 'Prosody Pup says: That wasn’t so hard!'),
    'QID393': ('pup-cruisin.webp', 'Prosody Pup says: Now you’re cruisin’!'),
    'QID395': ('pup-brains-feet.webp',
               'Prosody Pup says: You have brains in your head. You have feet in your shoes.'),
}

# The four SoundCloud players become local recordings.
AUDIO = {
    '589649961': ('strong-weak.mp3', 'Listen: Jack fell down and broke his crown'),
    '589651851': ('weak-strong.mp3', 'Listen: the mouse ran up the clock'),
    '589657122': ('weak-weak-strong.mp3', 'Listen: You have brains in your head. You have feet in your shoes.'),
    '589657482': ('strong-weak-weak.mp3', 'Listen: All the king’s horses and all the king’s men'),
}

SCORES = {
    'SC_08opkAlxsQacCMZ': 'lesson1',
    'SC_9RcQm5MakHK6mVL': 'lesson2',
    'SC_9tsapNgH5JV1hvT': 'lesson3',
    'SC_cGvitgdcUG0eIvz': 'lesson4',
    'SC_1I9A6rkZaMQ0Gfr': 'lesson5',
    'SC_9NNP8rELgjTWfzL': 'total',
}

# Corrections Prof. Gross approved (Dec 3 2026). (question, choice or 'text', old, new)
EDITS = [
    # Byron, "When We Two Parted": "And light is thy fame" -- the stem had an extra "the".
    ('QID619', 'text', 'And the light is thy fame', 'And light is thy fame'),
    # The correct option lacked the full stop the foil had: a visible cue.
    ('QID113', '1', 'the show appear', 'the show appear.'),
]
# Also: runs of spaces (":  I", "THE  night") collapse to one space in clean().
# The end-of-trainer feedback questions collect answers that nothing would
# store, so they and the page that held them are left out.
DROPPED = {'QID397', 'QID398', 'QID399', 'QID400', 'QID401', 'QID513'}


# The survey opens Lesson 2 with a long "Quick Overview" of six stress
# principles. Prof. Gross moved it (Dec 11 2026): the six principles become a
# review just before the Summary, and Lesson 2 keeps only a short opening.
OVERVIEW_HEAD = '<h2>Quick Overview: The Rhythm of English</h2>'
READY_LINE = '<p>Ready to discover the rhythmic patterns of English?</p>'
REVIEW_HEAD = '<h2>Review: The Rhythm of English</h2>'
REVIEW_CLOSE = '<p>Keep these patterns in mind as you read.</p>'


def restructure(screens):
    """Move the six-principle overview to the end as a review, and put a short
    overview (its first paragraph plus its closing line) in its old place."""
    k = next(i for i, sc in enumerate(screens)
             if sc['parts'][0].get('html', '').startswith(OVERVIEW_HEAD))
    full = screens.pop(k)
    assert full['block'].startswith('Lesson 2 '), full['block']
    assert len(full['parts']) == 1, 'overview screen should be one html part'
    body = full['parts'][0]['html']
    assert body.endswith(READY_LINE), 'overview closing line changed in the survey'
    first_p = body[len(OVERVIEW_HEAD):body.index('</p>') + len('</p>')]
    short = {'block': full['block'], 'parts': [
        {'type': 'html', 'html': OVERVIEW_HEAD + first_p + READY_LINE}]}
    screens.insert(k, short)
    full['block'] = 'Conclusion and optional feedback'
    full['parts'][0]['html'] = (REVIEW_HEAD + body[len(OVERVIEW_HEAD):-len(READY_LINE)]
                                + REVIEW_CLOSE)
    end = next(i for i, sc in enumerate(screens) if sc['block'].startswith('Conclusion'))
    screens.insert(end, full)
    return screens


def clean(fragment):
    """Strip Qualtrics styling and spacer paragraphs; keep the markup that
    carries meaning (headings, paragraphs, lists, strong, em, br)."""
    s = fragment or ''
    s = re.sub(r'\s(style|class|dir|width|height)="[^"]*"', '', s)
    while re.search(r'</?span>', s):
        s = re.sub(r'</?span>', '', s)
    s = s.replace('&nbsp;', ' ')
    s = htmlmod.unescape(s).replace('\u00a0', ' ')
    s = re.sub(r'<br\s*/?>\s*$', '', s.strip())
    s = re.sub(r' {2,}', ' ', s)
    s = s.replace('&', '&amp;') if '&' in s and '&amp;' not in s else s
    s = re.sub(r'<(p|div)>\s*(<strong>)?\s*(<br>)?\s*(</strong>)?\s*</\1>', '', s)
    s = re.sub(r'^\s*<div>(.*)</div>\s*$', r'\1', s, flags=re.S)
    s = re.sub(r'\s*\n\s*', ' ', s)
    # Drop layout whitespace between block tags only; a space between two
    # inline tags (</strong> <strong>) is a word boundary and must stay.
    s = re.sub(r'(</?(?:p|div|ul|ol|li|h\d)>)\s+(?=<)', r'\1', s)
    s = re.sub(r'\s+(?=</?(?:p|div|ul|ol|li|h\d)>)', '', s)
    # Typographic apostrophes everywhere: the survey mixed ' and ’ between an
    # item's two options ("jungle's" / "jungle’s"), which is a visible cue.
    s = re.sub(r"(?<=[A-Za-z])'(?=[A-Za-z])", '’', s)
    s = re.sub(r"(?<=\s)'(?=[A-Za-z])", '’', s)
    return s.strip()


def option_html(fragment):
    """An answer option: a single marked line. Punctuation or a space that
    slipped inside a stress mark (di<strong>GEST </strong>, <strong>US.</strong>)
    moves outside it, so the mark covers only the syllable."""
    s = clean(fragment)
    # One foil (Jabberwocky, QID112) sat in a <pre> block, so it showed in a
    # different typeface from the correct answer: a visible cue.
    s = re.sub(r'</?pre>', '', s).strip()
    s = re.sub(r'<strong>([A-Z\u2019\']+)([\s.,;:!?]+)</strong>', r'<strong>\1</strong>\2', s)
    return s.strip()


def text_of(fragment):
    t = re.sub(r'<[^>]+>', ' ', fragment)
    return re.sub(r'\s+', ' ', htmlmod.unescape(t)).strip().replace("'", '’')


def main(qsf_path):
    d = json.loads(Path(qsf_path).read_text(encoding='utf-8'))
    els = d['SurveyElements']
    qs = {e['PrimaryAttribute']: e['Payload'] for e in els if e['Element'] == 'SQ'}
    blocks = [e for e in els if e['Element'] == 'BL'][0]['Payload']
    blocks = blocks.values() if isinstance(blocks, dict) else blocks
    by_id = {b['ID']: b for b in blocks}
    flow = [e for e in els if e['Element'] == 'FL'][0]['Payload']['Flow']

    for qid, choice, old, new in EDITS:
        p = qs[qid]
        if choice == 'text':
            assert old in p['QuestionText'], (qid, old)
            p['QuestionText'] = p['QuestionText'].replace(old, new)
        else:
            disp = clean(p['Choices'][choice]['Display'])
            assert disp.endswith(old), (qid, choice, old)
            p['Choices'][choice]['Display'] = disp[: -len(old)] + new

    screens, items, checked = [], [], 0
    for f in flow:
        b = by_id[f['ID']]
        page = []
        pages = [page]
        for be in b['BlockElements']:
            if be['Type'] == 'Page Break':
                page = []
                pages.append(page)
            else:
                page.append(be['QuestionID'])
        for qids in pages:
            parts = []
            for qid in qids:
                if qid in DROPPED:
                    continue
                p = qs[qid]
                if p.get('DisplayLogic'):          # a feedback page: verify, do not store
                    cond = p['DisplayLogic']['0']['0']
                    src = cond['QuestionID']
                    chosen = cond['ChoiceLocator'].rsplit('/', 1)[1]
                    it = next(i for i in items if i['id'] == src)
                    it['feedback'] = True
                    fb = text_of(clean(p['QuestionText']))
                    right = next(o for o in it['options'] if o['correct'])
                    wrong = next(o for o in it['options'] if not o['correct'])
                    ok = chosen == right['choice']
                    want = ' '.join([
                        text_of(it['heading']),
                        '1/1 — Correct!' if ok else '0/1 — Not quite. Review the correct rhythm below.',
                        '✓ Correct answer' + (' (your choice)' if ok else ''),
                        text_of(right['html']),
                        '✗ Incorrect answer' + ('' if ok else ' (your choice)'),
                        text_of(wrong['html']),
                    ])
                    norm = lambda s: re.sub(r'[\s.]+', ' ', s).strip()
                    assert norm(fb) == norm(want), f'{qid} feedback differs:\n{fb}\n{want}'
                    checked += 1
                    continue
                if p.get('Selector') == 'GRB':
                    src, alt = IMAGES[qid]
                    parts.append({'type': 'image', 'src': 'images/' + src, 'alt': alt})
                    continue
                if p['QuestionType'] == 'MC':
                    body = clean(p['QuestionText'])
                    m = re.match(r'<p><strong>(Lesson \d • Question \d+ of \d+)</strong></p>(.*)$', body)
                    assert m, qid
                    order = [str(c) for c in p['ChoiceOrder']]
                    grades = {g['ChoiceID']: max(int(v) for v in g['Grades'].values()) for g in p['GradingData']}
                    assert sorted(grades.values()) == [0, 1], qid
                    lesson = int(m.group(1)[7])
                    item = {
                        'id': qid, 'lesson': lesson, 'heading': m.group(1),
                        'html': m.group(2), 'feedback': False,
                        'options': [{'choice': c, 'html': option_html(p['Choices'][c]['Display']),
                                     'correct': grades[c] == 1} for c in order],
                    }
                    items.append(item)
                    parts.append({'type': 'item', 'id': qid})
                    continue
                body = clean(p['QuestionText'])
                for sc, key in SCORES.items():
                    body = body.replace('${gr://%s/Score}' % sc, '<span data-score="%s">0</span>' % key)
                assert '${' not in body, qid
                # SoundCloud players -> audio parts, in place
                pieces = re.split(r'<iframe[^>]*tracks/(\d+)[^>]*></iframe>', body)
                for i, piece in enumerate(pieces):
                    if i % 2 == 0:
                        if piece.strip():
                            parts.append({'type': 'html', 'html': piece})
                    else:
                        fname, label = AUDIO[piece]
                        parts.append({'type': 'audio', 'src': 'audio/' + fname, 'label': label})
            if parts:
                screens.append({'block': b['Description'], 'parts': parts})

    screens = restructure(screens)

    data = {
        'source': Path(qsf_path).name,
        'surveyName': d['SurveyEntry']['SurveyName'],
        'screens': screens,
        'items': {i['id']: i for i in items},
    }
    for i in items:
        for o in i['options']:
            del o['choice']
    out = HERE / 'lessons.js'
    out.write_text(
        '/* Generated by build_lessons.py from %s. Do not edit by hand. */\n'
        'window.RHYTHM_TRAINER_DATA = %s;\n' % (data['source'], json.dumps(data, ensure_ascii=False, indent=1)),
        encoding='utf-8')
    per = {}
    for i in items:
        per[i['lesson']] = per.get(i['lesson'], 0) + 1
    print(f'{len(screens)} screens, {len(items)} items {per}, {checked} feedback pages verified -> {out}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'Rhythm_Trainer.qsf')
