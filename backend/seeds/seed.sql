-- Seed script to initialize database
-- This runs automatically when PostgreSQL container starts

-- Create a test user for development/testing
INSERT INTO users (id, name, email, "createdAt", "updatedAt") 
VALUES 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Test User', 'testuser@example.com', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Create sample boards
INSERT INTO boards (id, name, objects, "ownerId", "createdAt", "updatedAt")
VALUES 
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Demo Board', '[]', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
