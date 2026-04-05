








































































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