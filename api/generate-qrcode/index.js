const AlipaySdk = require('alipay-sdk').default;

// ↓↓↓ 请将您的密钥信息填入此处 ↓↓↓
const alipaySdk = new AlipaySdk({
  appId: '2021004130663007',
  privateKey: `MIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCmIqwN+0fpJb+jiPOdd3g1Dm5RmlshnRca+qPPRb2qA+//XELQW2SrEaEc1rxnTZ7NUiTv2iJegDR6fDixANRclljgM5tNEFyKoTxLNss591nATb0W62WA3kjc0m9qqxU9o18jHjeAl9zlR6F3S2fplk2iBNBOX2+t0yPSN32rs4KgJWjZ13cevMY4NP4n6IUR53j/jSgK+u/d6aUOCTdhj13s6CbmcEB6LQfAOj6erjDLsCFy/WebDGgE1nIp68VKncOk46iyc2MfcFJvzRsLAyxehHiHgtMH/LIUwA0VqZ80MM6+RA0D38Gl7qon7OhijUCG+a//2Y2zcUPZWJuhAgMBAAECggEAbbjKbzV86cNPjN7/HglwL4JHY8eQ1mNchinwlAzYVXfiQoGZcuhZVQ4AnP5JUeSWs73DvVEQj98WSarO+j+1AS0ep3wN3lim9bvFCVu33qG4+eOdtYxj7jdgYc7tXMJ+9cV3KMdlGp2xew/S2OnJSCFHRnDtbkVjiaa/qq+RZRrHOeJzp7XzKksyCmcby3GdQY7yad3QFfUOG3VfUELRN/eiu84k0VqsqCx+UQlSnLOLh1ZlqifkS7OwUgB1qweukYgyLp3vCLi3+dvTOagah3RjFFf/FB0fwI+Hn4rrh9on4pBG09AC75oj7FpmEtwzzd/wTF/kAUxV3MNZkIn0/QKBgQDuGykC9ycqv7VFpK8J1/5QM9CSpfzW4vS88iGRxs9mIVXHfREvkziet10QqCdrTLpE075VT2UYhGJq5C1uirS9cTly4kWe3L/87sDqIPm/Dkrls7sL+HvGFbEhRX/7HoINBusXNZhUMlyCw8xmcxKPNVGNoUj+G1dxplwUo7O92wKBgQCynuTEII6svdx70UIyKdQeDdYluDaQVkl+kjbo3fgyygj9TOKn0AqOkzYJK/Xero5ilfVaIG1ob1FGsFaLHyUWl8n2/vsNihEa+ij2idhYHaKGaPONDXrMoiUw3nic6uhJZ93wDYrZrRQaHA2hyC4ZvJR+PO9PY+97D+KPStIrMwKBgAx0VzzUeLP/uxedeZpmNeM0EqDZFdSXon2PnLnnUEnjTH1WyWNXrAqBRNjuMsGmDcgz2yzTLlKN+iflL4ssri+KkJq1wzaADXrJckXM28Nml/xT3mDN6ot97vnyjLMx8VOFHR7lqsYcrEIaw8JIGpxrCY0C9rJz86r6LK7XsTspAoGATd1YSmsK5yCo8czJ94YmcqeDd9Py7T7AMQ3aI+9HWBSckJcooxDc2UQxJRRlzRn49d77IrvKFeGY46DRSTpdd5jZsPN8S22pgUIWA0sZ5WedxswPh6idpID2h3QjzfvVINLHe/LbWYLKpYsfIixadFuxu8oiZFBjQBkvoVlzfuMCgYB8T5QKM9H7z9b5yM98AH86haHy2ufdwSkpY8eS9/CSHivM+uu0PHkFb87Yy9KznR1m+4Mn+1eUmJADbaWI+oaSBTZ+sqGTKF3ftZRtwopTlGnDqC5CZQRchQ2AJcFVpkpqVKS4pHyApAIVUkuRKORxhQFex41wMVazIUy/jCq94g==`,
  alipayPublicKey: `MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAm9Dp0DcnCo6gjFTBvP2eG12AgJOweSVJAXMPqT4EIlpeqbl7X9bJI1RSfawWJP6M8YamoBhXvfSgyN4a29DhnWD7jEqA/ckIIaYjws1mZqyY040oFDBj8JNwVshKUOdAmOkWUvhZybXaLl5VgoycCA6pYvcOWG21cS/cGAJoLomMV1Gnm8qWh4n/0KIGHwiNVEg/16jKUGffK1e0I6rbgLBp8LnVviHG4+RP7S+EWijPOjrXhCm6U5KDgCWW+jvR7iNGaI3Lsoz4vHvZuKZQA5ZdCFmHyRsuofC3/MWAq6vmlvvzLHi2DYjp4BcZImSinjzFU+xZ25R09dev/l2eUwIDAQAB`,
});

module.exports = async (req, res) => {
  // 从请求中获取前端传来的参数
  const { amount, days, admin_id } = req.query;

  if (!amount || !days || !admin_id) {
    return res.status(400).json({ error: 'Missing required query parameters: amount, days, admin_id' });
  }

  try {
    // 准备调用支付宝接口所需的业务参数
    const bizContent = {
      page: 'pages/user-scan/index', // 用户扫码后跳转的小程序页面
      query: `admin_id=${admin_id}&amount=${amount}&days=${days}`, // 需要传递给页面的参数
      describe: '租车免押金',
    };

    // 调用支付宝SDK执行生成小程序码的API
    const result = await alipaySdk.exec('alipay.open.app.qrcode.create', {
      bizContent: JSON.stringify(bizContent),
    });

    // 将支付宝返回的二维码链接发送回给前端
    res.status(200).json({ qr_code_url: result.qrCodeUrl });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
