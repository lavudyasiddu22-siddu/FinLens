import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, role } = body;

        // Ensure variables define essential data
        if (!email || !name || !role) {
            return NextResponse.json(
                { message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Simulate a network delay of 2000 milliseconds
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Simulate sending an email
        console.log(`\n================================`);
        console.log(`[Email Simulation Service]`);
        console.log(`Sending invite email to: ${email}`);
        console.log(`Name: ${name}`);
        console.log(`Role: ${role}`);
        console.log(`================================\n`);

        return NextResponse.json({
            message: `Invite successfully sent to ${email}`,
            status: 'success',
        });
    } catch (error) {
        return NextResponse.json(
            { message: 'Failed to process invite request' },
            { status: 500 }
        );
    }
}
