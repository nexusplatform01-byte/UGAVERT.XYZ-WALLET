import { NextResponse } from "next/server"

export async function GET() {
  try {
    const accountNo = process.env.RELWORX_ACCOUNT_NO
    const apiKey = process.env.RELWORX_API_KEY

    if (!accountNo || !apiKey) {
      return NextResponse.json({ success: false, message: "Missing API credentials" }, { status: 500 })
    }

    const url = `https://payments.relworx.com/api/mobile-money/check-wallet-balance?account_no=${accountNo}&currency=UGX`

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/vnd.relworx.v2",
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
    })

    const data = await response.json()

    if (data.success) {
      return NextResponse.json({
        success: true,
        balance: data.balance,
      })
    } else {
      return NextResponse.json({ success: false, message: "Failed to fetch balance" }, { status: 400 })
    }
  } catch (error) {
    console.error("[v0] Balance check error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
