# Server - URL Shortener Backend

Express.js backend for the URL Shortener application with PostgreSQL and Prisma ORM.

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Environment Setup

Create `.env` file with:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/url_shortener"
NODE_ENV="development"
PORT=5000
CORS_ORIGIN="http://localhost:3000"
```

### Database Migration

```bash
npm run prisma:migrate
```

### Start Development Server

```bash
npm run dev
```

## 📚 Available Scripts

- `npm start` - Run production server
- `npm run dev` - Run development server with auto-reload (nodemon)
- `npm run prisma:migrate` - Create/update database schema
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:studio` - Open Prisma Studio GUI

## 🏗️ Project Structure

```
server/
├── controllers/
│   └── linkController.js      # Business logic for link operations
├── routes/
│   └── links.js               # Express route definitions
├── prisma/
│   └── schema.prisma          # Database schema
├── server.js                  # Main server file
├── .env                       # Environment variables
├── package.json
└── .gitignore
```

## 📡 API Endpoints

### Health Check
```
GET /healthz
Status: 200
Body: { "ok": true, "version": "1.0" }
```

### Create Shortened Link
```
POST /api/links
Content-Type: application/json
Body: {
  "longUrl": "https://example.com/long/url",
  "customCode": "mycode" (optional, 3-8 alphanumeric chars)
}
Status: 201
Response: {
  "shortCode": "abc123",
  "longUrl": "https://example.com/long/url",
  "shortUrl": "http://localhost:5000/abc123",
  "clicks": 0,
  "createdAt": "2023-11-21T10:30:00.000Z"
}
```

### Get All Links
```
GET /api/links
Status: 200
Response: {
  "total": 5,
  "links": [
    {
      "shortCode": "abc123",
      "longUrl": "https://example.com/long/url",
      "shortUrl": "http://localhost:5000/abc123",
      "clicks": 42,
      "createdAt": "2023-11-21T10:30:00.000Z"
    }
  ]
}
```

### Get Single Link
```
GET /api/links/:code
Status: 200 or 404
Response: {
  "shortCode": "abc123",
  "longUrl": "https://example.com/long/url",
  "shortUrl": "http://localhost:5000/abc123",
  "clicks": 42,
  "createdAt": "2023-11-21T10:30:00.000Z"
}
```

### Delete Link
```
DELETE /api/links/:code
Status: 200 or 404
Response: {
  "message": "Link deleted successfully",
  "shortCode": "abc123"
}
```

### Redirect to Original URL
```
GET /:code
Status: 302 (Redirect) or 404
- Increments click count
- Redirects to original URL
```

## 🗄️ Database Schema

### Link Model
```prisma
model Link {
  id        Int     @id @default(autoincrement())
  shortCode String  @unique @db.VarChar(8)     // Unique identifier
  longUrl   String  @db.Text                   // Original URL
  clicks    Int     @default(0)                // Click counter
  createdAt DateTime @default(now())           // Creation timestamp

  @@index([shortCode])
}
```

## 🔑 Key Features

### URL Validation
- Validates URL format using native URL API
- Rejects malformed URLs

### Short Code Generation
- Auto-generates 6-character random alphanumeric codes
- Ensures uniqueness with database constraints
- Supports custom 3-8 character codes

### Conflict Handling
- Returns HTTP 409 when custom code already exists
- Prevents duplicate short codes

### Click Tracking
- Atomic increment on each successful redirect
- Persisted to database

### Error Handling
- Comprehensive error messages
- Proper HTTP status codes
- Development-mode error details

## 📂 Controllers

### linkController.js

**shortenUrl(req, res)**
- Validates input URL
- Checks for existing custom code (409 if exists)
- Generates unique short code
- Creates database record
- Returns created link

**getAllLinks(req, res)**
- Retrieves all links
- Orders by creation date (newest first)
- Returns with counts

**getLinkByCode(req, res)**
- Finds link by short code
- Returns 404 if not found
- Includes full link statistics

**deleteLink(req, res)**
- Finds and deletes link
- Returns 404 if not found
- Confirms deletion

## 🔒 Middleware

- `cors`: Enables cross-origin requests from frontend
- `express.json()`: Parses JSON request bodies
- Custom error handler: Catches and formats errors
- 404 handler: Routes undefined paths

## 🌍 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | postgresql://user:pass@localhost:5432/db |
| NODE_ENV | Runtime environment | development \| production |
| PORT | Server port | 5000 |
| CORS_ORIGIN | Allowed origin for CORS | http://localhost:3000 |

## 🧪 Testing

### Test URL Creation
```bash
curl -X POST http://localhost:5000/api/links \
  -H "Content-Type: application/json" \
  -d '{"longUrl":"https://example.com"}'
```

### Test Health Check
```bash
curl http://localhost:5000/healthz
```

### Test Redirect
```bash
curl -i http://localhost:5000/abc123
# Should return 302 with Location header
```

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Update DATABASE_URL with production database
3. Set appropriate CORS_ORIGIN
4. Run: `npm start`
5. Use process manager (PM2, systemd, Docker, etc.)

## 📦 Dependencies

- **express**: Web framework
- **cors**: Cross-origin resource sharing
- **prisma**: ORM for database operations
- **@prisma/client**: Prisma client
- **pg**: PostgreSQL driver
- **dotenv**: Environment variable management

## 🛠️ Development Dependencies

- **nodemon**: Auto-restart on file changes

## 🐛 Troubleshooting

### Database Connection Failed
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists

### Port Already in Use
- Change PORT in .env
- Or kill process: `lsof -ti:5000 | xargs kill -9` (macOS/Linux)

### CORS Errors
- Verify CORS_ORIGIN matches frontend URL
- Check middleware order in server.js

## 📝 Notes

- Short codes are case-sensitive
- URLs are stored as-is (no modification)
- Clicks are atomic increments (no race conditions)
- Database indexes on shortCode for fast lookups
