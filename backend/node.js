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

app.post("/login", (req, res) => {
  const { address } = req.body;

  const checkSql = "SELECT * FROM users WHERE address = ?";

  db.query(checkSql, [address], (err, results) => {
    if (err) return res.status(500).send(err);

    if (results.length === 0) {
      // 신규 유저 → INSERT
      const insertSql = "INSERT INTO users (address, created_at) VALUES (?, NOW())";
      db.query(insertSql, [address], (err2) => {
        if (err2) return res.status(500).send(err2);

        // 다시 조회
        db.query(checkSql, [address], (err3, newResult) => {
          if (err3) return res.status(500).send(err3);

          res.json({
            address: newResult[0].address,
            created_at: newResult[0].created_at
          });
        });
      });

    } else {
      // 기존 유저 → results 사용
      res.json({
        address: results[0].address,
        created_at: results[0].created_at
      });
    }
  });
});

// 메시지 생성
app.get("/message", (req, res) => {
    //논스 생성
  const nonce = Math.floor(Math.random() * 1000000);
   //메시지 생성
  const message = `로그인 인증\nnonce: ${nonce}`;

  // 🔥 DB나 메모리에 nonce 저장 (중요)
  nonceStore[nonce] = true;

  res.json({ message });
});