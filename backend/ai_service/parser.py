"""Deterministic natural-language search query parser grounded in Bhopal DB lookups."""

import re

from tutors.models import Board, ClassLevel, Locality, Subject

ROMAN_CLASSES = {
    'xii': 12,
    'xi': 11,
    'ix': 9,
    'viii': 8,
    'vii': 7,
    'vi': 6,
    'iv': 4,
    'iii': 3,
    'ii': 2,
    'v': 5,
    'x': 10,
    'i': 1,
}

SUBJECT_ALIASES = {
    'Mathematics': [r'\bmaths?\b', r'\bmathematics\b', r'\bmath\b'],
    'Physics': [r'\bphysics\b', r'\bphy\b'],
    'Chemistry': [r'\bchemistry\b', r'\bchem\b'],
    'Biology': [r'\bbiology\b', r'\bbio\b'],
    'English': [r'\benglish\b', r'\beng\b', r'\bgrammar\b', r'\bliterature\b'],
    'Hindi': [r'\bhindi\b'],
    'Science': [r'\bscience\b', r'\bsci\b'],
    'Social Studies': [r'\bsocial\s+studies\b', r'\bsocial\s+science\b', r'\bsst\b', r'\bhistory\b', r'\bgeography\b'],
    'Computer Science': [r'\bcomputer\s+science\b', r'\bcomputer\b', r'\bcompsci\b', r'\bcs\b', r'\bcoding\b', r'\bpython\b'],
    'Accountancy': [r'\baccountancy\b', r'\baccounts?\b', r'\baccounting\b'],
    'Economics': [r'\beconomics\b', r'\becon\b', r'\beco\b'],
}

BOARD_ALIASES = {
    'CBSE': [r'\bcbse\b'],
    'ICSE': [r'\bicse\b', r'\bisc\b'],
    'State Board': [r'\bstate\s+board\b', r'\bstate\b'],
    'IB': [r'\bib\b', r'\binternational\s+baccalaureate\b'],
}

LOCALITY_ALIASES = {
    'Arera Colony': [r'\barera\s+colony\b', r'\barera\b'],
    'MP Nagar': [r'\bmp\s+nagar\b', r'\bm\.p\.?\s+nagar\b', r'\bmaharana\s+pratap\s+nagar\b'],
    'Kolar Road': [r'\bkolar\s+road\b', r'\bkolar\s+rd\b', r'\bkolar\b'],
    'Shahpura': [r'\bshahpura\b'],
    'Bawadia Kalan': [r'\bbawadia\s+kalan\b', r'\bbawadiya\s+kalan\b', r'\bbawadia\b'],
    'Hoshangabad Road': [r'\bhoshangabad\s+road\b', r'\bhoshangabad\s+rd\b', r'\bnarmadapuram\s+road\b', r'\bhoshangabad\b'],
    'Gulmohar Colony': [r'\bgulmohar\s+colony\b', r'\bgulmohar\b'],
    'Ayodhya Bypass': [r'\bayodhya\s+bypass\b', r'\bayodhya\s+nagar\b', r'\bayodhya\b'],
    'Indrapuri': [r'\bindrapuri\b', r'\bbhel\b'],
    'Kohefiza': [r'\bkohefiza\b', r'\bkoh-?e-?fiza\b'],
    'Lalghati': [r'\blalghati\b', r'\blal\s+ghati\b'],
    'Bairagarh / Airport Road': [r'\bbairagarh\b', r'\bairport\s+road\b', r'\bairport\s+rd\b', r'\bsant\s+hirdaram\s+nagar\b'],
    'TT Nagar / New Market': [r'\btt\s+nagar\b', r'\bt\.t\.?\s+nagar\b', r'\btatya\s+tope\s+nagar\b', r'\bnew\s+market\b'],
    'Saket Nagar': [r'\bsaket\s+nagar\b', r'\bsaket\b'],
}


def _extract_class_level(text: str) -> int | None:
    patterns = [
        r'\b(?:class|grade|std|standard)\s*[-:]?\s*(1[0-2]|[1-9])(?:st|nd|rd|th)?\b',
        r'\b(1[0-2]|[1-9])(?:st|nd|rd|th)\s*(?:class|grade|std|standard)?\b',
    ]
    for pat in patterns:
        match = re.search(pat, text, flags=re.IGNORECASE)
        if match:
            return int(match.group(1))

    roman_match = re.search(
        r'\b(?:class|grade|std|standard)\s+(xii|xi|ix|viii|vii|vi|iv|iii|ii|v|x|i)\b',
        text,
        flags=re.IGNORECASE,
    )
    if roman_match:
        return ROMAN_CLASSES[roman_match.group(1).lower()]
    return None


def _extract_max_fee(text: str) -> int | None:
    match = re.search(
        r'\b(?:under|below|max|maximum|within|upto|up\s+to|budget|less\s+than|<=?)\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d+)?)\s*(k)?\b',
        text,
        flags=re.IGNORECASE,
    )
    if match:
        raw_num = match.group(1).replace(',', '')
        try:
            amount = float(raw_num)
            if match.group(2):
                amount *= 1000
            if amount > 0:
                return int(round(amount))
        except ValueError:
            return None

    symbol_match = re.search(r'₹\s*([\d,]+)\s*(k)?\b', text, flags=re.IGNORECASE)
    if symbol_match:
        raw_num = symbol_match.group(1).replace(',', '')
        try:
            amount = float(raw_num)
            if symbol_match.group(2):
                amount *= 1000
            if amount > 0:
                return int(round(amount))
        except ValueError:
            return None
    return None


def parse_search_query(query: str) -> dict:
    """Extract structured TutorNear filter parameters from free-form text."""
    text = (query or '').strip()
    lower = text.lower()

    filters: dict[str, str | int | bool] = {}
    labels: list[dict[str, str]] = []

    if not text:
        return {
            'query': text,
            'filters': filters,
            'labels': labels,
            'method': 'deterministic',
        }

    # Class level
    class_num = _extract_class_level(lower)
    if class_num is not None:
        cl = ClassLevel.objects.filter(slug=f'class-{class_num}').first()
        if cl:
            filters['class_level'] = cl.slug
            labels.append({'key': 'class_level', 'label': cl.name})

    # Subject
    subjects_by_name = {s.name: s for s in Subject.objects.all()}
    for name, patterns in SUBJECT_ALIASES.items():
        if name in subjects_by_name and any(re.search(p, lower) for p in patterns):
            subj = subjects_by_name[name]
            filters['subject'] = subj.slug
            labels.append({'key': 'subject', 'label': subj.name})
            break

    # Board
    boards_by_name = {b.name: b for b in Board.objects.all()}
    for name, patterns in BOARD_ALIASES.items():
        if name in boards_by_name and any(re.search(p, lower) for p in patterns):
            brd = boards_by_name[name]
            filters['board'] = brd.slug
            labels.append({'key': 'board', 'label': brd.name})
            break

    # Locality (check Bhopal aliases, then dynamic DB fallback)
    localities = list(Locality.objects.all())
    localities_by_name = {loc.name: loc for loc in localities}
    matched_locality = None
    for name, patterns in LOCALITY_ALIASES.items():
        if name in localities_by_name and any(re.search(p, lower) for p in patterns):
            matched_locality = localities_by_name[name]
            break
    if matched_locality is None:
        for loc in localities:
            if loc.name.lower() in lower:
                matched_locality = loc
                break
    if matched_locality is not None:
        filters['locality'] = matched_locality.slug
        labels.append({'key': 'locality', 'label': matched_locality.name})

    # Teaching mode
    if re.search(r'\b(home\s+tuition|home\s+tutor|at\s+home|home\s+visit|in-?home|home)\b', lower):
        filters['teaching_mode'] = 'home'
        labels.append({'key': 'teaching_mode', 'label': 'Home Tuition'})
    elif re.search(r'\b(classroom|coaching\s+centre|coaching\s+center|coaching|centre|center|offline\s+batch|batch)\b', lower):
        filters['teaching_mode'] = 'classroom'
        labels.append({'key': 'teaching_mode', 'label': 'Classroom / Centre'})

    # Max fee
    max_fee = _extract_max_fee(lower)
    if max_fee is not None:
        filters['max_fee'] = max_fee
        labels.append({'key': 'max_fee', 'label': f'Under ₹{max_fee:,}'})

    # Verified only
    if re.search(r'\b(verified|trusted|vetted|background\s+checked)\b', lower):
        filters['verified_only'] = True
        labels.append({'key': 'verified_only', 'label': 'Verified Only'})

    return {
        'query': text,
        'filters': filters,
        'labels': labels,
        'method': 'deterministic',
    }
