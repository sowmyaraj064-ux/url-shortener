# URL Shortener Application

A full-stack application for creating and managing shortened URLs with analytics tracking. Built with Node.js/Express backend and React frontend.

## 🚀 Features

- **URL Shortening**: Convert long URLs to short, shareable links
- **Custom Codes**: Create custom short codes or auto-generate random ones
- **Click Tracking**: Track the number of clicks for each shortened link
- **Analytics Dashboard**: View all created links with statistics
- **Link Management**: Delete links and view detailed statistics
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Redirect**: Fast 302 redirects to original URLs

## 📋 Project Structure

```
url-shortener/
├── server/                 # Express.js backend
│   ├── controllers/
│   │   └── linkController.js
│   ├── routes/
│   │   └── links.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── server.js
│   ├── .env
│   ├── package.json
│   └── .gitignore
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ShortenerForm.jsx
│   │   │   └── ShortenerForm.css
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Dashboard.css
│   │   │   ├── StatsPage.jsx
│   │   │   └── StatsPage.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .gitignore
└── README.md
```

## 🛠️ Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

## 📦 Installation

### 1. PostgreSQL Setup

First, ensure you have PostgreSQL installed and running. Create a database for the application:

```bash
createdb url_shortener
```

### 2. Backend Setup

```bash
cd server
npm install
```

Configure the database connection by updating `.env`:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/url_shortener"
NODE_ENV="development"
PORT=5000
CORS_ORIGIN="http://localhost:3000"
```

Initialize the Prisma schema:

```bash
npm run prisma:migrate
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

## 🚀 Running the Application

### Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`

Available endpoints:
- `GET /healthz` - Health check
- `POST /api/links` - Create shortened link
- `GET /api/links` - Get all links
- `GET /api/links/:code` - Get link details
- `DELETE /api/links/:code` - Delete link
- `GET /:code` - Redirect to original URL

### Start the Frontend Development Server

In a new terminal:

```bash
cd client
npm run dev
```

The frontend will start on `http://localhost:3000`

## 📚 API Documentation

### Health Check
```
GET /healthz
Response: { "ok": true, "version": "1.0" }
```

### Create Shortened Link
```
POST /api/links
Body: {
  "longUrl": "https://example.com/very/long/url",
  "customCode": "mycode" (optional)
}
Response: {
  "shortCode": "abc123",
  "longUrl": "https://example.com/very/long/url",
  "shortUrl": "http://localhost:5000/abc123",
  "clicks": 0,
  "createdAt": "2023-11-21T10:30:00Z"
}
```

### Get All Links
```
GET /api/links
Response: {
  "total": 5,
  "links": [...]
}
```

### Get Single Link
```
GET /api/links/:code
Response: {
  "shortCode": "abc123",
  "longUrl": "https://example.com/very/long/url",
  "shortUrl": "http://localhost:5000/abc123",
  "clicks": 42,
  "createdAt": "2023-11-21T10:30:00Z"
}
```

### Delete Link
```
DELETE /api/links/:code
Response: {
  "message": "Link deleted successfully",
  "shortCode": "abc123"
}
```

### Redirect to Original URL
```
GET /:code
Response: 302 Redirect to original URL
```

## 🎨 Frontend Routes

- `/` - Dashboard with shortener form and links list
- `/code/:code` - Link statistics page

## 🗄️ Database Schema

### Link Table
```
- id (Integer, Primary Key)
- shortCode (String, Unique, VarChar(8))
- longUrl (Text)
- clicks (Integer, Default: 0)
- createdAt (DateTime, Default: now)
```

## 🔧 Configuration

### Environment Variables (Server)

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | Required |
| NODE_ENV | Environment (development/production) | development |
| PORT | Server port | 5000 |
| CORS_ORIGIN | Frontend URL for CORS | http://localhost:3000 |

## 📋 Code Generation Rules

### Short Code Generation

- **Auto-generated**: 6-8 random alphanumeric characters
- **Custom**: 3-8 alphanumeric characters
- **Uniqueness**: Guaranteed via database unique constraint with retry logic

### Click Tracking

- Incremented on each redirect via `GET /:code`
- Database update happens before redirect

## 🚨 Error Handling

### Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 302 | Redirect |
| 400 | Bad Request (invalid input) |
| 404 | Not Found |
| 409 | Conflict (custom code exists) |
| 500 | Server Error |

## 🧪 Testing the Application

1. **Create a shortened link**:
   - Go to `http://localhost:3000`
   - Enter a long URL
   - (Optional) Enter a custom code
   - Click "Shorten URL"

2. **View link statistics**:
   - Click "Stats" on any link in the dashboard
   - See original URL, short URL, and click count

3. **Redirect to original URL**:
   - Copy the short URL
   - Open it in a new tab
   - Verify redirect and click count increases

4. **Delete a link**:
   - Click "Delete" on any link
   - Link is removed from dashboard and database

## 📦 Building for Production

### Build Frontend
```bash
cd client
npm run build
```

Output will be in `client/dist/`

### Production Server Setup

1. Update `.env` with production database URL
2. Set `NODE_ENV=production`
3. Run: `npm start` (instead of `npm run dev`)

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env`
- Ensure database `url_shortener` exists

### CORS Errors
- Verify CORS_ORIGIN matches frontend URL
- Check both frontend and backend are running

### Port Already in Use
- Backend: Change PORT in `.env`
- Frontend: Vite will prompt for alternate port

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📞 Support

For issues or questions, please create an issue in the repository.
