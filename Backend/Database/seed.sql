INSERT INTO departments (name, description)
VALUES
(
    'Electricity Department',
    'Handles electricity and street light related complaints'
),
(
    'Sanitation Department',
    'Handles garbage collection and sanitation issues'
),
(
    'Water Supply Department',
    'Handles water supply and pipeline related complaints'
),
(
    'Drainage Department',
    'Handles drainage and sewer related complaints'
),
(
    'Roads Department',
    'Handles potholes, damaged roads and footpaths'
),
(
    'Transport Department',
    'Handles traffic signals, bus stops and transport infrastructure'
),
(
    'Public Health Department',
    'Handles mosquito breeding, stray animals and public health issues'
),
(
    'Welfare Department',
    'Handles welfare schemes and community services'
),
(
    'Revenue Department',
    'Handles municipal tax and revenue related complaints'
)
ON CONFLICT (name) DO NOTHING;

-- Demo accounts. Existing accounts and credentials are never updated.
-- Password for each seeded account: Password@123
INSERT INTO users (full_name, email, phone, password_hash, role, department_id)
VALUES
(
    'Demo Citizen',
    'citizen@civicbloom.demo',
    '9000000001',
    '$2b$10$C5n.Fo3sy7jX48U9QTC1T.cY9qNPrce0PSni.pDpPMD.oWmaqXiGe',
    'citizen',
    NULL
),
(
    'Demo Roads Officer',
    'officer@civicbloom.demo',
    '9000000002',
    '$2b$10$C5n.Fo3sy7jX48U9QTC1T.cY9qNPrce0PSni.pDpPMD.oWmaqXiGe',
    'officer',
    (SELECT id FROM departments WHERE name = 'Roads Department')
),
(
    'Demo Administrator',
    'admin@civicbloom.demo',
    '9000000003',
    '$2b$10$C5n.Fo3sy7jX48U9QTC1T.cY9qNPrce0PSni.pDpPMD.oWmaqXiGe',
    'admin',
    NULL
)
ON CONFLICT (email) DO NOTHING;
