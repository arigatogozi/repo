










































































// 서명 검증
app.post("/verify", (req, res) => {
  try {
    const { address, signature, message } = req.body;
    const nonce = message.split("nonce: ")[1];

    console.log("받은 값:", address, signature, message);

    // 🔥 서명에서 주소 복구
    const recoveredAddress = ethers.verifyMessage(message, signature);

    console.log("복구된 주소:", recoveredAddress);

    // 🔥 진짜 검증
    if (!nonceStore[nonce]) {
      return res.status(401).json({
    success: false, 
    message: "서명 검증 실패"
      });
    }

    else if (recoveredAddress.toLowerCase() === address.toLowerCase()) {
      delete nonceStore[nonce];
      return res.json({
        success: true,
        message: "로그인 성공"
      });
    } else {
      return res.status(401).json({
    success: false, 
    message: "서명 검증 실패"
      });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 에러" });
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
}); 