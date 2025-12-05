#!/bin/bash

# Run the database migration script
echo "Running database migration..."
psql $POSTGRES_URL -f scripts/init-database.sql

echo "Migration completed successfully!"
