import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const accountNo = process.env.RELWORX_ACCOUNT_NO
    const apiKey = process.env.RELWORX_API_KEY

    if (!accountNo || !apiKey) {
      return NextResponse.json({ success: false, message: "Missing API credentials" }, { status: 500 })
    }

    const body = await request.json()
    const { msisdn, amount, description } = body

    // Generate unique reference
    const reference = `WTH-${Date.now()}-${Math.random().toString(36).substring(7)}`

    const response = await fetch("https://payments.relworx.com/api/mobile-money/send-payment", {
      method: "POST",
      headers: {
        Accept: "application/vnd.relworx.v2",
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        account_no: accountNo,
        reference,
        msisdn,
        currency: "UGX",
        amount,
        description: description || "Withdrawal from UGAVERT WALLET",
      }),
    })

    const data = await response.json()

    if (data.success) {
      return NextResponse.json({
        success: true,
        message: data.message,
        internal_reference: data.internal_reference,
      })
    } else {
      return NextResponse.json({ success: false, message: data.message || "Failed to send payment" }, { status: 400 })
    }
  } catch (error) {
    console.error("[v0] Withdrawal error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
