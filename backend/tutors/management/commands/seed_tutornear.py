"""Idempotent management command to seed realistic Bhopal, MP TutorNear demo data."""

from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import User
from enquiries.models import Enquiry, EnquiryMessage, Report, Review, SavedTutor
from tutors.models import Board, ClassLevel, Locality, Subject, TutorProfile

SUBJECTS = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Hindi',
    'Science',
    'Social Studies',
    'Computer Science',
    'Accountancy',
    'Economics',
]

BOARDS = ['CBSE', 'ICSE', 'State Board', 'IB']

LOCALITIES = [
    {
        'name': 'Arera Colony',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462016',
        'latitude': Decimal('23.214500'),
        'longitude': Decimal('77.434400'),
    },
    {
        'name': 'MP Nagar',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462011',
        'latitude': Decimal('23.231300'),
        'longitude': Decimal('77.432600'),
    },
    {
        'name': 'Kolar Road',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462042',
        'latitude': Decimal('23.175700'),
        'longitude': Decimal('77.419100'),
    },
    {
        'name': 'Shahpura',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462039',
        'latitude': Decimal('23.199700'),
        'longitude': Decimal('77.427200'),
    },
    {
        'name': 'Bawadia Kalan',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462026',
        'latitude': Decimal('23.184300'),
        'longitude': Decimal('77.436600'),
    },
    {
        'name': 'Hoshangabad Road',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462026',
        'latitude': Decimal('23.186900'),
        'longitude': Decimal('77.456100'),
    },
    {
        'name': 'Gulmohar Colony',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462039',
        'latitude': Decimal('23.192000'),
        'longitude': Decimal('77.433000'),
    },
    {
        'name': 'Ayodhya Bypass',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462041',
        'latitude': Decimal('23.268300'),
        'longitude': Decimal('77.465500'),
    },
    {
        'name': 'Indrapuri',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462022',
        'latitude': Decimal('23.249600'),
        'longitude': Decimal('77.463100'),
    },
    {
        'name': 'Kohefiza',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462001',
        'latitude': Decimal('23.271100'),
        'longitude': Decimal('77.381200'),
    },
    {
        'name': 'Lalghati',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462030',
        'latitude': Decimal('23.276400'),
        'longitude': Decimal('77.367900'),
    },
    {
        'name': 'Bairagarh / Airport Road',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462030',
        'latitude': Decimal('23.275600'),
        'longitude': Decimal('77.340800'),
    },
    {
        'name': 'TT Nagar / New Market',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462003',
        'latitude': Decimal('23.235600'),
        'longitude': Decimal('77.402100'),
    },
    {
        'name': 'Saket Nagar',
        'city': 'Bhopal',
        'state': 'Madhya Pradesh',
        'pincode': '462024',
        'latitude': Decimal('23.208900'),
        'longitude': Decimal('77.451900'),
    },
]

PARENTS = [
    ('priya.sharma@demo.tutornear.in', 'Priya Sharma', 'Class 10', 'CBSE', 'Arera Colony'),
    ('rajesh.menon@demo.tutornear.in', 'Rajesh Menon', 'Class 12', 'ICSE', 'Shahpura'),
    ('deepa.iyer@demo.tutornear.in', 'Deepa Iyer', 'Class 8', 'CBSE', 'Kolar Road'),
    ('sanjay.kulkarni@demo.tutornear.in', 'Sanjay Kulkarni', 'Class 11', 'State Board', 'MP Nagar'),
    ('meera.patel@demo.tutornear.in', 'Meera Patel', 'Class 6', 'IB', 'Bawadia Kalan'),
]

TUTORS = [
    {
        'email': 'ananya.mehta@demo.tutornear.in',
        'full_name': 'Ananya Mehta',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Weekdays 4:30 PM – 8:00 PM · Sat 10:00 AM – 1:00 PM',
        'current_profession': 'M.Sc. Mathematics · Former Faculty, Campion & St. Joseph Alumni Mentor',
        'bio': (
            'Concept-first Mathematics and Physics mentor in Arera Colony helping Classes 9–12 '
            'students across Bhopal CBSE, ICSE, and State Board schools build strong exam intuition.'
        ),
        'experience_years': 7,
        'fee_amount': Decimal('4500.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.BOTH,
        'locality': 'Arera Colony',
        'lat_offset': Decimal('0.001800'),
        'lng_offset': Decimal('-0.001200'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [9, 10, 11, 12],
        'subjects': ['Mathematics', 'Physics'],
        'boards': ['CBSE', 'ICSE', 'State Board'],
        'reviews': [
            (0, 5, 'Ananya helped my daughter move from 72% to 94% in Class 10 CBSE Maths. Patient, structured, and shares weekly progress notes.', 10, 'Mathematics'),
            (2, 5, 'Very clear explanations and calm teaching pace. Always punctual for home sessions near E-4 Arera Colony.', 9, 'Mathematics'),
            (1, 5, 'Best mentor in Bhopal we have worked with for board exam preparation.', 12, 'Physics'),
        ],
    },
    {
        'email': 'vidyasetu.academy@demo.tutornear.in',
        'full_name': 'Raghavendra Rao',
        'provider_type': TutorProfile.ProviderType.COACHING_CENTRE,
        'centre_name': 'VidyaSetu Learning Centre',
        'batch_timings': 'Mon–Fri 5:00 PM – 8:30 PM · Weekend Mock Tests Sun 9:30 AM',
        'current_profession': 'Founder & Senior Physics Faculty · MP Nagar Zone-II',
        'bio': (
            'Small-batch coaching centre in the MP Nagar Zone-II education hub with max 10 students '
            'per batch. Focused on Physics, Chemistry, and Maths for CBSE & State Board students.'
        ),
        'experience_years': 12,
        'fee_amount': Decimal('6500.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.CLASSROOM,
        'locality': 'MP Nagar',
        'lat_offset': Decimal('-0.001400'),
        'lng_offset': Decimal('0.001000'),
        'availability_status': TutorProfile.AvailabilityStatus.LIMITED,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [9, 10, 11, 12],
        'subjects': ['Mathematics', 'Physics', 'Chemistry'],
        'boards': ['CBSE', 'State Board'],
        'reviews': [
            (3, 5, 'Much more personal attention than the crowded MP Nagar institutes. Weekly chapter tests keep students consistent.', 11, 'Physics'),
            (0, 4, 'Well-organized faculty and transparent monthly fee structure.', 10, 'Chemistry'),
        ],
    },
    {
        'email': 'arjun.nair@demo.tutornear.in',
        'full_name': 'Arjun Nair',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Tue/Thu/Sat 5:30 PM – 8:30 PM',
        'current_profession': 'Software Engineer · MANIT Bhopal Alumnus',
        'bio': (
            'Hands-on Computer Science and Mathematics tutor covering Shahpura, Arera Colony, '
            'and Gulmohar. Teaches Python, SQL, and logical problem-solving for CBSE, ICSE, and IB.'
        ),
        'experience_years': 5,
        'fee_amount': Decimal('850.00'),
        'fee_unit': TutorProfile.FeeUnit.HOUR,
        'teaching_mode': TutorProfile.TeachingMode.HOME,
        'locality': 'Shahpura',
        'lat_offset': Decimal('0.001500'),
        'lng_offset': Decimal('-0.000900'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [8, 9, 10, 11, 12],
        'subjects': ['Computer Science', 'Mathematics'],
        'boards': ['CBSE', 'ICSE', 'IB'],
        'reviews': [
            (1, 5, 'Makes coding concepts intuitive instead of rote learning. My son genuinely looks forward to class.', 12, 'Computer Science'),
            (4, 5, 'Great balance of theory and live Python practice.', 10, 'Computer Science'),
        ],
    },
    {
        'email': 'kavita.deshmukh@demo.tutornear.in',
        'full_name': 'Kavita Deshmukh',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Mon–Fri 3:30 PM – 6:30 PM',
        'current_profession': 'B.Ed. Educator · Primary & Middle School Specialist',
        'bio': (
            'Warm, encouraging tutor on Kolar Road for Classes 1–7 specializing in foundational '
            'English, Hindi, Mathematics, and Science with activity-based worksheets.'
        ),
        'experience_years': 9,
        'fee_amount': Decimal('3000.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.HOME,
        'locality': 'Kolar Road',
        'lat_offset': Decimal('-0.001200'),
        'lng_offset': Decimal('0.001800'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [1, 2, 3, 4, 5, 6, 7],
        'subjects': ['English', 'Hindi', 'Mathematics', 'Science'],
        'boards': ['CBSE', 'ICSE', 'State Board'],
        'reviews': [
            (4, 5, 'Wonderful with younger learners. Reading fluency improved within two months.', 6, 'English'),
            (2, 4, 'Gentle, dependable, and communicates clearly with parents around Kolar Road.', 5, 'Mathematics'),
        ],
    },
    {
        'email': 'nalanda.scholars@demo.tutornear.in',
        'full_name': 'Dr. Sunita Verma',
        'provider_type': TutorProfile.ProviderType.COACHING_CENTRE,
        'centre_name': 'Nalanda Scholars Hub',
        'batch_timings': 'Mon–Sat 4:00 PM – 7:30 PM · Morning Doubt Desk 7:30 AM',
        'current_profession': 'Ph.D. Chemistry · Academic Director, Indrapuri',
        'bio': (
            'Structured science coaching hub near Indrapuri / BHEL Bhopal offering Biology, '
            'Chemistry, and Physics for Classes 9–12 with dedicated board-paper clinics.'
        ),
        'experience_years': 14,
        'fee_amount': Decimal('7500.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.BOTH,
        'locality': 'Indrapuri',
        'lat_offset': Decimal('0.000900'),
        'lng_offset': Decimal('-0.001500'),
        'availability_status': TutorProfile.AvailabilityStatus.LIMITED,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [9, 10, 11, 12],
        'subjects': ['Chemistry', 'Biology', 'Physics'],
        'boards': ['CBSE', 'ICSE', 'State Board'],
        'reviews': [
            (3, 5, 'Organic chemistry became so much simpler with their reaction-mapping method.', 11, 'Chemistry'),
        ],
    },
    {
        'email': 'nisha.bhat@demo.tutornear.in',
        'full_name': 'Nisha Bhat',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Mon/Wed/Fri 4:30 PM – 7:30 PM',
        'current_profession': 'M.A. English Literature · Senior School Educator',
        'bio': (
            'Writing-focused English and Social Studies mentor near Bawadia Kalan helping '
            'middle and high-school students excel in essays, grammar, and literature analysis.'
        ),
        'experience_years': 8,
        'fee_amount': Decimal('4200.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.BOTH,
        'locality': 'Bawadia Kalan',
        'lat_offset': Decimal('0.002000'),
        'lng_offset': Decimal('-0.001400'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [6, 7, 8, 9, 10, 11, 12],
        'subjects': ['English', 'Social Studies'],
        'boards': ['IB', 'ICSE', 'CBSE'],
        'reviews': [
            (4, 5, 'Transformed my child’s essay clarity and confidence in class discussions.', 6, 'English'),
            (1, 4, 'Detailed feedback on every assignment and great reading recommendations.', 10, 'Social Studies'),
        ],
    },
    {
        'email': 'vikram.sethi@demo.tutornear.in',
        'full_name': 'Vikram Sethi',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Weekdays 6:00 PM – 9:00 PM · Sun 10:00 AM – 1:00 PM',
        'current_profession': 'Chartered Accountant · Commerce Mentor',
        'bio': (
            'Practical Accountancy and Economics mentor near TT Nagar / New Market for Classes '
            '11–12 using real-world balance sheets, case studies, and timed board walkthroughs.'
        ),
        'experience_years': 10,
        'fee_amount': Decimal('5200.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.CLASSROOM,
        'locality': 'TT Nagar / New Market',
        'lat_offset': Decimal('-0.000700'),
        'lng_offset': Decimal('0.001400'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [11, 12],
        'subjects': ['Accountancy', 'Economics', 'Mathematics'],
        'boards': ['CBSE', 'ICSE', 'State Board'],
        'reviews': [
            (1, 5, 'Crystal clear journal entries and macroeconomics graphs. Scored 96 in pre-boards.', 12, 'Accountancy'),
        ],
    },
    {
        'email': 'cornerstone.tutors@demo.tutornear.in',
        'full_name': 'Karthik Subramanian',
        'provider_type': TutorProfile.ProviderType.COACHING_CENTRE,
        'centre_name': 'Cornerstone Study Circle',
        'batch_timings': 'Mon–Fri 4:30 PM – 7:30 PM',
        'current_profession': 'B.Tech MANIT Bhopal · Mathematics Coordinator',
        'bio': (
            'Calm, disciplined after-school study circle in Gulmohar Colony for Classes 6–10 '
            'focusing on daily homework clarity, Science fundamentals, and exam confidence.'
        ),
        'experience_years': 6,
        'fee_amount': Decimal('3800.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.CLASSROOM,
        'locality': 'Gulmohar Colony',
        'lat_offset': Decimal('0.001300'),
        'lng_offset': Decimal('-0.001100'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [6, 7, 8, 9, 10],
        'subjects': ['Mathematics', 'Science', 'Social Studies'],
        'boards': ['CBSE', 'State Board'],
        'reviews': [
            (2, 4, 'Consistent routine and regular parent check-ins near Gulmohar Colony.', 8, 'Science'),
        ],
    },
    {
        'email': 'rohan.kapoor@demo.tutornear.in',
        'full_name': 'Rohan Kapoor',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Flexible evening slots · 5:00 PM – 8:00 PM',
        'current_profession': 'M.Sc. Life Sciences · Biology Educator',
        'bio': (
            'Visual, diagram-led Biology and Chemistry tutor serving Saket Nagar and Hoshangabad '
            'Road students. Breaks complex physiology and genetics into memorable frameworks.'
        ),
        'experience_years': 4,
        'fee_amount': Decimal('650.00'),
        'fee_unit': TutorProfile.FeeUnit.HOUR,
        'teaching_mode': TutorProfile.TeachingMode.HOME,
        'locality': 'Saket Nagar',
        'lat_offset': Decimal('-0.001800'),
        'lng_offset': Decimal('0.001400'),
        'availability_status': TutorProfile.AvailabilityStatus.LIMITED,
        'verification_status': TutorProfile.VerificationStatus.VERIFIED,
        'classes': [8, 9, 10, 11, 12],
        'subjects': ['Biology', 'Chemistry', 'Science'],
        'boards': ['CBSE', 'ICSE', 'State Board'],
        'reviews': [
            (0, 5, 'Very engaging lessons with neat diagram notes after every chapter.', 10, 'Biology'),
        ],
    },
    {
        'email': 'sneha.reddy@demo.tutornear.in',
        'full_name': 'Sneha Reddy',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Weekdays 4:00 PM – 6:30 PM',
        'current_profession': 'M.A. Hindi · Language Teacher',
        'bio': (
            'Patient Hindi and English language tutor in Kohefiza focused on spoken confidence, '
            'spelling, reading comprehension, and board grammar preparation for Classes 1–10.'
        ),
        'experience_years': 5,
        'fee_amount': Decimal('2500.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.BOTH,
        'locality': 'Kohefiza',
        'lat_offset': Decimal('-0.001600'),
        'lng_offset': Decimal('0.000800'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.PENDING,
        'classes': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        'subjects': ['Hindi', 'English'],
        'boards': ['CBSE', 'ICSE', 'State Board'],
        'reviews': [],
    },
    {
        'email': 'horizon.stem@demo.tutornear.in',
        'full_name': 'Siddharth Joshi',
        'provider_type': TutorProfile.ProviderType.COACHING_CENTRE,
        'centre_name': 'Horizon STEM Collective',
        'batch_timings': 'Tue–Sun 4:30 PM – 8:00 PM',
        'current_profession': 'Academic Lead · Hoshangabad Road',
        'bio': (
            'Boutique STEM coaching collective along Hoshangabad Road supporting IB, ICSE, and '
            'CBSE learners with Computer Science labs and concept-deep Mathematics.'
        ),
        'experience_years': 6,
        'fee_amount': Decimal('8200.00'),
        'fee_unit': TutorProfile.FeeUnit.MONTH,
        'teaching_mode': TutorProfile.TeachingMode.CLASSROOM,
        'locality': 'Hoshangabad Road',
        'lat_offset': Decimal('-0.001400'),
        'lng_offset': Decimal('0.001800'),
        'availability_status': TutorProfile.AvailabilityStatus.FULL,
        'verification_status': TutorProfile.VerificationStatus.PENDING,
        'classes': [9, 10, 11, 12],
        'subjects': ['Mathematics', 'Physics', 'Computer Science'],
        'boards': ['IB', 'CBSE', 'ICSE'],
        'reviews': [],
    },
    {
        'email': 'aditya.rao@demo.tutornear.in',
        'full_name': 'Aditya Rao',
        'provider_type': TutorProfile.ProviderType.INDIVIDUAL,
        'centre_name': '',
        'batch_timings': 'Mon–Fri 6:00 PM – 8:30 PM',
        'current_profession': 'B.Sc. Economics · Foundation Tutor',
        'bio': (
            'Structured tutor covering Lalghati and Bairagarh / Airport Road for Classes 7–10 '
            'across Mathematics, Social Studies, and introductory Economics.'
        ),
        'experience_years': 3,
        'fee_amount': Decimal('550.00'),
        'fee_unit': TutorProfile.FeeUnit.HOUR,
        'teaching_mode': TutorProfile.TeachingMode.HOME,
        'locality': 'Lalghati',
        'lat_offset': Decimal('0.001400'),
        'lng_offset': Decimal('-0.001200'),
        'availability_status': TutorProfile.AvailabilityStatus.ACCEPTING,
        'verification_status': TutorProfile.VerificationStatus.PENDING,
        'classes': [7, 8, 9, 10],
        'subjects': ['Mathematics', 'Social Studies', 'Economics'],
        'boards': ['CBSE', 'State Board'],
        'reviews': [],
    },
]


class Command(BaseCommand):
    help = 'Seed TutorNear Bhopal master lookups, 12 diverse tutor profiles, reviews, and demo accounts (idempotent).'

    @transaction.atomic
    def handle(self, *args, **options):
        # 1. Master Lookups
        class_map: dict[int, ClassLevel] = {}
        for num in range(1, 13):
            obj, _ = ClassLevel.objects.update_or_create(
                slug=f'class-{num}',
                defaults={'name': f'Class {num}', 'sort_order': num},
            )
            class_map[num] = obj

        subject_map: dict[str, Subject] = {}
        for name in SUBJECTS:
            obj, _ = Subject.objects.get_or_create(name=name)
            subject_map[name] = obj

        board_map: dict[str, Board] = {}
        for name in BOARDS:
            obj, _ = Board.objects.get_or_create(name=name)
            board_map[name] = obj

        locality_map: dict[str, Locality] = {}
        for item in LOCALITIES:
            obj, _ = Locality.objects.update_or_create(
                name=item['name'],
                city=item['city'],
                defaults={
                    'state': item['state'],
                    'pincode': item['pincode'],
                    'latitude': item['latitude'],
                    'longitude': item['longitude'],
                },
            )
            locality_map[item['name']] = obj

        # 2. Demo parent/student users
        parent_users: list[User] = []
        for email, full_name, default_class, default_board, default_locality in PARENTS:
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'full_name': full_name,
                    'role': User.Role.PARENT_STUDENT,
                    'account_status': User.AccountStatus.ACTIVE,
                    'default_class': default_class,
                    'default_board': default_board,
                    'default_locality': default_locality,
                },
            )
            if created:
                user.set_password('DemoPass123!')
                user.save(update_fields=['password'])
            else:
                updates = []
                if user.default_board != default_board:
                    user.default_board = default_board
                    updates.append('default_board')
                if user.default_locality != default_locality:
                    user.default_locality = default_locality
                    updates.append('default_locality')
                if updates:
                    user.save(update_fields=updates)
            parent_users.append(user)

        # 3. Tutor users, profiles, completed enquiries & reviews
        created_profiles = 0
        created_reviews = 0
        for data in TUTORS:
            user, user_created = User.objects.get_or_create(
                email=data['email'],
                defaults={
                    'full_name': data['full_name'],
                    'role': User.Role.TUTOR,
                    'account_status': User.AccountStatus.ACTIVE,
                    'default_locality': data['locality'],
                },
            )
            if user_created:
                user.set_password('DemoPass123!')
                user.save(update_fields=['password'])
            else:
                updates = []
                if user.full_name != data['full_name']:
                    user.full_name = data['full_name']
                    updates.append('full_name')
                if user.default_locality != data['locality']:
                    user.default_locality = data['locality']
                    updates.append('default_locality')
                if updates:
                    user.save(update_fields=updates)

            locality = locality_map[data['locality']]
            profile, profile_created = TutorProfile.objects.update_or_create(
                user=user,
                defaults={
                    'provider_type': data['provider_type'],
                    'centre_name': data['centre_name'],
                    'batch_timings': data['batch_timings'],
                    'current_profession': data['current_profession'],
                    'bio': data['bio'],
                    'experience_years': data['experience_years'],
                    'fee_amount': data['fee_amount'],
                    'fee_unit': data['fee_unit'],
                    'teaching_mode': data['teaching_mode'],
                    'locality': locality,
                    'latitude': locality.latitude + data['lat_offset'],
                    'longitude': locality.longitude + data['lng_offset'],
                    'availability_status': data['availability_status'],
                    'verification_status': data['verification_status'],
                },
            )
            profile.class_levels.set([class_map[c] for c in data['classes']])
            profile.subjects.set([subject_map[s] for s in data['subjects']])
            profile.boards.set([board_map[b] for b in data['boards']])
            if profile_created:
                created_profiles += 1

            for parent_idx, rating, comment, class_num, subject_name in data['reviews']:
                parent = parent_users[parent_idx]
                subject_obj = subject_map[subject_name]
                class_obj = class_map[class_num]
                marker = f'Seeded completed enquiry for {class_obj.name} {subject_obj.name}.'
                enquiry, _ = Enquiry.objects.get_or_create(
                    parent_student=parent,
                    tutor=profile,
                    message=marker,
                    defaults={
                        'class_level': class_obj,
                        'subject': subject_obj,
                        'board': board_map.get(parent.default_board) or board_map['CBSE'],
                        'preferred_mode': data['teaching_mode'],
                        'status': Enquiry.Status.COMPLETED,
                    },
                )
                _, rev_created = Review.objects.update_or_create(
                    enquiry=enquiry,
                    defaults={
                        'reviewer': parent,
                        'tutor': profile,
                        'rating': rating,
                        'comment': comment,
                    },
                )
                if rev_created:
                    created_reviews += 1

        # Clean up any non-Bhopal localities and remove separate MP Board lookup if present
        removed_count, _ = Locality.objects.exclude(city='Bhopal').delete()
        mp_board = Board.objects.filter(name__iexact='MP Board').first()
        if mp_board is not None:
            Enquiry.objects.filter(board=mp_board).update(board=board_map['State Board'])
            mp_board.delete()

        # 4. Seed demo Admin account
        admin_user, admin_created = User.objects.get_or_create(
            email='admin@demo.tutornear.in',
            defaults={
                'full_name': 'TutorNear Admin',
                'role': User.Role.ADMIN,
                'account_status': User.AccountStatus.ACTIVE,
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if admin_created:
            admin_user.set_password('AdminPass123!')
            admin_user.save(update_fields=['password'])

        # 5. Seed active demo workflow records
        priya = parent_users[0]
        ananya_profile = TutorProfile.objects.filter(user__email='ananya.mehta@demo.tutornear.in').first()
        arjun_profile = TutorProfile.objects.filter(user__email='arjun.nair@demo.tutornear.in').first()
        kavita_profile = TutorProfile.objects.filter(user__email='kavita.deshmukh@demo.tutornear.in').first()
        sneha_profile = TutorProfile.objects.filter(user__email='sneha.reddy@demo.tutornear.in').first()

        if ananya_profile:
            SavedTutor.objects.get_or_create(user=priya, tutor=ananya_profile)
            pending_enq, p_created = Enquiry.objects.get_or_create(
                parent_student=priya,
                tutor=ananya_profile,
                message='Looking for Class 10 CBSE Maths home tuition near Arera Colony twice a week.',
                defaults={
                    'class_level': class_map[10],
                    'subject': subject_map['Mathematics'],
                    'board': board_map['CBSE'],
                    'preferred_mode': TutorProfile.TeachingMode.HOME,
                    'status': Enquiry.Status.PENDING,
                },
            )
            if p_created:
                EnquiryMessage.objects.create(
                    enquiry=pending_enq,
                    sender=priya,
                    body='Looking for Class 10 CBSE Maths home tuition near Arera Colony twice a week.',
                )

        if arjun_profile:
            SavedTutor.objects.get_or_create(user=priya, tutor=arjun_profile)
            Enquiry.objects.get_or_create(
                parent_student=priya,
                tutor=arjun_profile,
                message='Interested in Python and board preparation for Class 10 in Shahpura.',
                defaults={
                    'class_level': class_map[10],
                    'subject': subject_map['Computer Science'],
                    'board': board_map['CBSE'],
                    'preferred_mode': TutorProfile.TeachingMode.HOME,
                    'status': Enquiry.Status.COMPLETED,
                },
            )

        if kavita_profile:
            accepted_enq, a_created = Enquiry.objects.get_or_create(
                parent_student=priya,
                tutor=kavita_profile,
                message='Would love evening English support for Class 6 near Kolar Road.',
                defaults={
                    'class_level': class_map[6],
                    'subject': subject_map['English'],
                    'board': board_map['CBSE'],
                    'preferred_mode': TutorProfile.TeachingMode.HOME,
                    'status': Enquiry.Status.ACCEPTED,
                },
            )
            if a_created:
                EnquiryMessage.objects.create(
                    enquiry=accepted_enq,
                    sender=priya,
                    body='Would love evening English support for Class 6 near Kolar Road.',
                )
                EnquiryMessage.objects.create(
                    enquiry=accepted_enq,
                    sender=kavita_profile.user,
                    body='Happy to help! I have Tue/Thu 4:30 PM available along Kolar Road. Does that work?',
                )

        if sneha_profile and not sneha_profile.verification_doc_url:
            sneha_profile.verification_doc_url = 'https://example.com/docs/sneha-reddy-degree.pdf'
            sneha_profile.save(update_fields=['verification_doc_url'])

        if sneha_profile:
            Report.objects.get_or_create(
                reporter=priya,
                reported_user=sneha_profile.user,
                reason='Fee unit looked slightly unclear on listing — please review during onboarding.',
                defaults={'status': Report.Status.OPEN},
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'Bhopal seed complete: {ClassLevel.objects.count()} classes, '
                f'{Subject.objects.count()} subjects, {Board.objects.count()} boards, '
                f'{Locality.objects.count()} Bhopal localities ({removed_count} old removed), '
                f'{TutorProfile.objects.count()} tutors ({created_profiles} new), '
                f'{Review.objects.count()} reviews ({created_reviews} new), '
                f'{Report.objects.count()} reports.'
            )
        )
        self.stdout.write(
            'Demo accounts:\n'
            '  Admin:          admin@demo.tutornear.in / AdminPass123!\n'
            '  Parent/Student: priya.sharma@demo.tutornear.in / DemoPass123!\n'
            '  Tutor (Ver.):   ananya.mehta@demo.tutornear.in / DemoPass123!\n'
            '  Tutor (Pend.):  sneha.reddy@demo.tutornear.in / DemoPass123!'
        )
