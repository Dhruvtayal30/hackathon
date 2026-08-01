
DROP TABLE IF EXISTS status_history CASCADE;
DROP TABLE IF EXISTS user_complaints CASCADE;
DROP TABLE IF EXISTS complaints CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

DROP TYPE IF EXISTS complaint_relation CASCADE;
DROP TYPE IF EXISTS complaint_priority CASCADE;
DROP TYPE IF EXISTS complaint_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";



CREATE TYPE user_role AS ENUM (
    'citizen',
    'officer',
    'admin'
);

CREATE TYPE complaint_status AS ENUM (
    'submitted',
    'assigned',
    'in_progress',
    'resolved',
    'closed',
    'rejected'
);

CREATE TYPE complaint_priority AS ENUM (
    'low',
    'medium',
    'high',
    'critical'
);

CREATE TYPE complaint_relation AS ENUM (
    'creator',
    'supporter'
);



CREATE TABLE departments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) UNIQUE NOT NULL,

    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



CREATE TABLE users (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(150) UNIQUE NOT NULL,

    phone VARCHAR(15) UNIQUE NOT NULL,

    password_hash TEXT NOT NULL,

    role user_role NOT NULL DEFAULT 'citizen',

    department_id UUID,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_department
        FOREIGN KEY (department_id)
        REFERENCES departments(id)
        ON DELETE SET NULL
);



CREATE TABLE complaints (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(200),

    description TEXT NOT NULL,

    category VARCHAR(100) NOT NULL,

    priority complaint_priority DEFAULT 'medium',

    status complaint_status DEFAULT 'submitted',

    image_path TEXT,

    latitude DECIMAL(10,7)
        CHECK (latitude BETWEEN -90 AND 90),

    longitude DECIMAL(10,7)
        CHECK (longitude BETWEEN -180 AND 180),

    address TEXT,

    department_id UUID,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_complaints_department
        FOREIGN KEY (department_id)
        REFERENCES departments(id)
        ON DELETE SET NULL
);



CREATE TABLE user_complaints (

    user_id UUID NOT NULL,

    complaint_id UUID NOT NULL,

    relation complaint_relation DEFAULT 'creator',

    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY(user_id, complaint_id),

    CONSTRAINT fk_uc_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_uc_complaint
        FOREIGN KEY (complaint_id)
        REFERENCES complaints(id)
        ON DELETE CASCADE
);



CREATE TABLE status_history (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    complaint_id UUID NOT NULL,

    status complaint_status NOT NULL,

    changed_by UUID,

    remarks TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_status_complaint
        FOREIGN KEY (complaint_id)
        REFERENCES complaints(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_status_user
        FOREIGN KEY (changed_by)
        REFERENCES users(id)
        ON DELETE SET NULL
);


CREATE INDEX idx_users_email
ON users(email);

CREATE INDEX idx_users_phone
ON users(phone);

CREATE INDEX idx_users_department
ON users(department_id);

CREATE INDEX idx_complaints_status
ON complaints(status);

CREATE INDEX idx_complaints_priority
ON complaints(priority);

CREATE INDEX idx_complaints_category
ON complaints(category);

CREATE INDEX idx_complaints_department
ON complaints(department_id);

CREATE INDEX idx_complaints_location
ON complaints(latitude, longitude);

CREATE INDEX idx_status_history
ON status_history(complaint_id);