import { NextResponse } from 'next/server';
import { getAgroGoods } from '@/lib/data';

export async function GET() {
  try {
    const goods = getAgroGoods();
    return NextResponse.json(goods);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ message: 'Failed to fetch commodity data' }, { status: 500 });
  }
}
