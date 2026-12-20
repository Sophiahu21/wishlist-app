import _ from 'lodash';
import { sql } from '@/lib/db';

export async function GET(){
    const data = await sql`
        SELECT * FROM wishlist ORDER BY date_added
    `;

    return Response.json ({ row: data }, {status: 200});
}


export async function POST (request){
    const body = await request.json(request);
    if (!body) return error('request must be in json!', 400);

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json(
        { error: 'Expected a JSON object' },
        { status: 400 }
    );
    }

    const name = body.name;
    const price = body.price;
    const date_added = body.date_added;
    const desired_date = body.desired_date;
    const desire_level = body.desire_level;
    const category = body.category;
    const product_link = body.product_link ?? null;
    const notes = body.notes ?? null;
    const purchased = body.purchased ?? false;

    if (typeof name !== 'string' || !name.trim()) {
        return Response.json(
            { error: 'Must have a valid name' },
            { status: 400 }
        );
    }

    if (!Number.isFinite(price) || price < 0) {
        return Response.json(
            { error: 'Invalid price' },
            { status: 400 }
        );
    }

    if(typeof purchased !== 'boolean'){
        return Response.json(
            {error: 'Purchased must be true or false'},
            {status: 400}
        );
    }

    const [wishlist] = await sql`
    INSERT INTO wishlist(name, price, date_added, desired_date, desire_level, category, product_link, notes, purchased)
    VALUES (${name}, ${price}, ${date_added}, ${desired_date}, ${desire_level}, ${category}, ${product_link}, ${notes}, ${purchased})
    RETURNING *
    `;

    return Response.json(wishlist, {status: 201});

}
