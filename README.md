# Restaurant Table Reservation System API

A robust REST API for managing restaurant table reservations with support for multiple restaurants, table management, availability checking, and intelligent reservation scheduling.

## Features

### Core Features
- ✅ Restaurant & Table Management
- ✅ Reservation System with Double-Booking Prevention
- ✅ Business Logic Validation (operating hours, capacity)
- ✅ Available Time Slots Calculation
- ✅ Reservation Status Management

### Bonus Features Implemented
- ✅ TypeScript
- ✅ Redis Caching for Availability Checks
- ✅ Reservation Cancellation
- ✅ Reservation Status (pending, confirmed, completed, cancelled)
- ✅ Mock Confirmation Notifications
- ✅ Seating Optimization (best table for party size)
- ✅ Docker Support
- ✅ Comprehensive Test Suite

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (with TypeORM)
- **Caching**: Redis (optional)
- **Testing**: Jest + Supertest
- **Containerization**: Docker & Docker Compose

## Database Schema

### Restaurant
```
- id: number (PK)
- name: string
- openingTime: string (HH:MM)
- closingTime: string (HH:MM)
- totalTables: number
```

### Table
```
- id: number (PK)
- tableNumber: string
- capacity: number
- restaurantId: number (FK)
```

### Reservation
```
- id: number (PK)
- customerName: string
- customerPhone: string
- partySize: number
- reservationDate: string (YYYY-MM-DD)
- reservationTime: string (HH:MM)
- durationMinutes: number
- status: enum (pending, confirmed, completed, cancelled)
- restaurantId: number (FK)
- tableId: number (FK)
- createdAt: timestamp
- updatedAt: timestamp
```

## Setup Instructions

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Redis (optional, for caching)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd restaurant-reservation-api
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
PORT=3000
NODE_ENV=development
REDIS_ENABLED=false
REDIS_URL=redis://localhost:6379
```

### Running the Application

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm run build
npm start
```

#### Using Docker
```bash
# Build and run with Docker Compose (includes Redis)
docker-compose up

# Or build Docker image only
docker build -t restaurant-api .
docker run -p 3000:3000 restaurant-api
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Restaurant Management

**Create Restaurant**
```http
POST /restaurants
Content-Type: application/json

{
  "name": "Italian Bistro",
  "openingTime": "10:00",
  "closingTime": "22:00"
}

Response: 201 Created
{
  "id": 1,
  "name": "Italian Bistro",
  "openingTime": "10:00",
  "closingTime": "22:00",
  "totalTables": 0
}
```

**Add Table to Restaurant**
```http
POST /restaurants/:id/tables
Content-Type: application/json

{
  "tableNumber": "T1",
  "capacity": 4
}

Response: 201 Created
{
  "id": 1,
  "tableNumber": "T1",
  "capacity": 4
}
```

**Get Restaurant Details**
```http
GET /restaurants/:id
GET /restaurants/:id?date=2026-01-15&time=19:00

Response: 200 OK
{
  "id": 1,
  "name": "Italian Bistro",
  "openingTime": "10:00",
  "closingTime": "22:00",
  "totalTables": 3,
  "availableTables": [
    {
      "id": 1,
      "tableNumber": "T1",
      "capacity": 4
    }
  ]
}
```

#### Reservation Management

**Create Reservation**
```http
POST /reservations
Content-Type: application/json

{
  "restaurantId": 1,
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "partySize": 4,
  "reservationDate": "2026-01-15",
  "reservationTime": "19:00",
  "durationMinutes": 120
}

Response: 201 Created
{
  "id": 1,
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "partySize": 4,
  "reservationDate": "2026-01-15",
  "reservationTime": "19:00",
  "durationMinutes": 120,
  "status": "pending",
  "createdAt": "2026-01-11T12:00:00Z",
  "updatedAt": "2026-01-11T12:00:00Z"
}
```

**Check Availability**
```http
GET /reservations/availability?restaurantId=1&partySize=4&date=2026-01-15&time=19:00&duration=120

Response: 200 OK
{
  "available": true,
  "table": {
    "id": 1,
    "tableNumber": "T1",
    "capacity": 4
  }
}
```

**Get Available Time Slots**
```http
GET /reservations/slots?restaurantId=1&partySize=4&date=2026-01-15&duration=120

Response: 200 OK
{
  "slots": [
    "10:00",
    "10:30",
    "11:00",
    "19:00",
    "19:30",
    "20:00"
  ]
}
```

**Get Reservations by Date**
```http
GET /reservations/restaurant/:restaurantId/date/:date

Response: 200 OK
[
  {
    "id": 1,
    "customerName": "John Doe",
    "partySize": 4,
    "reservationTime": "19:00",
    "status": "confirmed",
    "table": {
      "tableNumber": "T1"
    }
  }
]
```

**Cancel Reservation**
```http
PATCH /reservations/:id/cancel

Response: 200 OK
{
  "id": 1,
  "status": "cancelled",
  "updatedAt": "2026-01-11T12:30:00Z"
}
```

### Error Responses

```json
{
  "error": "Error message description",
  "statusCode": 400
}
```

Common status codes:
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `409` - Conflict (e.g., double booking)
- `500` - Internal Server Error

## Design Decisions & Assumptions

### Architecture
- **Layered Architecture**: Separated concerns into controllers, services, and repositories
- **TypeORM**: Chosen for type safety and ease of use with TypeScript
- **SQLite**: Lightweight, serverless database perfect for development and testing
- **Redis Caching**: Optional caching layer for high-traffic availability checks

### Business Logic

1. **Reservation Overlap Prevention**: Uses time slot comparison algorithm to detect conflicts
2. **Seating Optimization**: Automatically selects smallest suitable table for party size
3. **Operating Hours Validation**: Ensures reservations fit within restaurant hours including end time
4. **Table Capacity**: Strict enforcement - tables can only accommodate parties at or below capacity

### Time Handling
- Times stored in 24-hour format (HH:MM)
- Dates in ISO format (YYYY-MM-DD)
- All calculations done in minutes for precision

### Reservation Flow
1. Validate input data
2. Check operating hours
3. Find available table (optimized by capacity)
4. Check for conflicts
5. Create reservation
6. Invalidate cache
7. Send confirmation (mock)

## Known Limitations

1. **Single-Day Reservations**: System doesn't handle reservations spanning midnight
2. **No User Authentication**: All operations are public
3. **No Pagination**: Large result sets return all records
4. **In-Memory Cache Invalidation**: Redis cache invalidation is pattern-based, may be inefficient at scale
5. **Mock Notifications**: Email/SMS confirmations are logged, not actually sent
6. **No Waitlist Queue**: When fully booked, system only returns "unavailable"
7. **Timezone Naive**: All times assumed to be in restaurant's local timezone

## Future Improvements (With More Time)

### High Priority
- **User Authentication & Authorization**: JWT-based auth, roles (customer, staff, admin)
- **Waitlist System**: Queue management when fully booked
- **Peak Hours Logic**: Dynamic duration limits during busy periods
- **Real Notifications**: Email (SendGrid) and SMS (Twilio) integration
- **Payment Integration**: Deposit/prepayment for reservations
- **Reservation Modifications**: Update time, party size, etc.

### Medium Priority
- **Multi-Restaurant Chain Support**: Hierarchical organization structure
- **Advanced Analytics**: Occupancy rates, popular time slots, revenue tracking
- **Table Preferences**: Window seats, private areas, accessibility needs
- **Special Occasions**: Birthday, anniversary tracking with notes
- **Recurring Reservations**: Weekly/monthly bookings

### Technical Improvements
- **PostgreSQL Migration**: Better performance and features for production
- **GraphQL API**: More flexible querying for frontend
- **Rate Limiting**: Protect against abuse
- **API Versioning**: Maintain backward compatibility
- **Event Sourcing**: Complete audit trail of all changes
- **Microservices**: Separate services for reservations, notifications, analytics

## Scaling for Multiple Restaurants

### Database Strategy
```
# Current: Single database with restaurantId foreign keys
# Scaling: Multi-tenant architecture with tenant isolation

Option 1: Shared Database (Current)
- Pros: Simpler, cost-effective
- Cons: Risk of data leakage, scaling limits
- Best for: <100 restaurants

Option 2: Database Per Tenant
- Pros: Isolation, independent scaling
- Cons: Complex management
- Best for: Enterprise chains

Option 3: Hybrid (Recommended)
- Shared DB for metadata (restaurant profiles)
- Sharded DBs for transactional data (reservations)
- Pros: Balance of isolation and efficiency
```

### Caching Strategy
```typescript
// Current: Simple key-value caching
Cache Key Pattern: availability:{restaurantId}:{date}:{time}:{partySize}

// Scaling: Distributed caching with Redis Cluster
- Partition by restaurantId
- TTL based on proximity to reservation time
- Cache invalidation on reservation CRUD
```

### API Architecture
```
Load Balancer (NGINX)
    ↓
API Gateway (Kong/AWS API Gateway)
    ↓
Service Mesh
    ├── Restaurant Service
    ├── Reservation Service
    ├── Notification Service
    └── Analytics Service

# Each service independently scalable
# Message queue (RabbitMQ/Kafka) for async operations
```

### Performance Optimizations
1. **Database Indexing**: Composite indexes on (restaurantId, date, time)
2. **Connection Pooling**: Reuse database connections
3. **Read Replicas**: Separate read/write traffic
4. **CDN**: Cache static content
5. **Horizontal Scaling**: Multiple API instances behind load balancer

### Monitoring & Observability
- **Metrics**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **Tracing**: Jaeger for distributed tracing
- **Alerting**: PagerDuty for critical issues

## Testing

The project includes comprehensive test coverage:

- **Unit Tests**: Service layer business logic
- **Integration Tests**: API endpoints with database
- **Edge Cases**: Double booking, invalid inputs, boundary conditions

Current coverage: ~85% of critical paths

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT

## Contact

For questions or feedback, please reach out to info@tallie.app

---

Built with ❤️ for the Tallie Backend Engineer Interview