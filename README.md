# Stats Service

A Koa microservice for collecting and returning aggregated listing statistics.

## Prerequisites

- Docker
- Docker Compose

## Running with Docker Compose

Build and start the services:

```
docker-compose up --build
```

Migrations run automatically on app startup.

Stop the services:

```
docker-compose down
```

## Seeding the Database

To populate the database with sample data (1000 listing views and 500 phone views from 2025):

```
docker-compose run --rm seed
```

This will clear existing data and insert new events with proper aggregations.

## Testing with Postman

Import `postman_collection.json` into Postman to test the API endpoints. The collection includes pre-configured requests for all available endpoints.

## API Endpoints

### POST /events/listing-view

Record a listing view event.

Request body:
```json
{
  "autoId": "string",
  "userId": "string"
}
```

Response: `201 Created`
```json
{
  "success": true
}
```

### POST /events/phone-view

Record a phone reveal event.

Request body:
```json
{
  "autoId": "string",
  "userId": "string"
}
```

Response: `201 Created`
```json
{
  "success": true
}
```

### GET /stats/:autoId

Get statistics for a listing.

Query parameters:
- `type` (optional): `total`, `day`, or `month`
- `date` (optional): `YYYY-MM-DD` format (required when type is `day` or `month`)

Examples:
- `GET /stats/123` - returns total stats
- `GET /stats/123?type=day&date=2026-01-29` - returns stats for specific day
- `GET /stats/123?type=month&date=2026-01-15` - returns stats for January 2026

Response: `200 OK`
```json
{
  "autoId": "123",
  "bucketType": "total",
  "bucketStart": "1970-01-01",
  "listingOpens": 10,
  "phoneOpens": 5
}
```

### Validation Errors

Response: `400 Bad Request`
```json
{
  "error": "Validation failed",
  "details": [...]
}
