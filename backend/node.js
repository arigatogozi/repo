const express = require("express"); // 1. express 불러오기
const app = express();              // 2. app 생성
const mysql = require('mysql2');
const cors = require("cors");
const nonceStore = {};
const { ethers } = require("ethers");
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "1234",
  database: "myapp"
});

app.use(cors());
app.use(express.json());
app.listen(3000, () => {
    console.log("서버 실행 중: http://localhost:3000");
});

db.connect(err => {
  if (err) {
    console.error("DB 연결 실패:", err);
  } else {
    console.log("DB 연결 성공");
  }
});