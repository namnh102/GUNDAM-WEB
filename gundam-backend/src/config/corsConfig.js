// Cấu hình CORS cho backend
const corsOptions = {
  origin: '*', // Cho phép tất cả các origin trong môi trường phát triển
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400 // 24 giờ
};

module.exports = corsOptions;
