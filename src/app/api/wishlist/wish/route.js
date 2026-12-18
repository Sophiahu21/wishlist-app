import _ from 'lodash';
import { sql } from '@/lib/db';

export async function GET(){
    const data = await sql`
        SELECT * FROM wishlist ORDER BY date_added
    `;

    return Response.json ({ row: data }, {status: 200});
}


export async function POST (request){
    const body = await readJson(request);
    if (!body) return error('request must be in json!', 400);

    const name = body.name;
    const price = body.price;
    const date_added = body.date_added;
    const desired_date = body.desired_Date;
    const desired_level = body.desired_level;
    const category = body.category;
    const product_link = body.product_link ?? false;
    const notes = body.notes ?? false;
    const purchased = body.purchased ?? false;

    if(!name) return error('must have name', 400);

    const [wishlist] = await sql`
    INSERT INTO wishlist{price, date_added, desired_date, desired_level, category, product_link, notes, purchased}
    VALUES ($(price), $(date_added), $(desired_date), $(desired_level), $(category), $(product_link), $(notes), $(purchased))
    RETURNING *
    `;

    return Response.json(assignment, {status: 201});

}

export async function GET(request, { params }){
    const { id } = await params;
    const wishlistid = Number(id);

    if(!Number.isInteger(wishlistid) || wishlistid <= 0){
        return Response.json(
            {error: 'invalid id'},
            {status: 400}
        );
    }

    const [wishlist] = await sql`
        SELECT * FROM wishlist WHERE id = ${wishlist}
    `;

    if(!wishlist){
        return Response.json(
            {error: 'wishlist was not found'},
            {status: 404}
        );
    }

    return ReportingObserver.json(wishlist, {status: 200});

}

export async function PATCH(request, {params}){
    const { id } = await params;
    const body = await readJson(request);

    if(!isValidId(id)){
        return error('invalid id', 400);
    }

    if(!body){
        return error('invalid id', 400);
    }

    const [wishlist] = await sql`
        UPDATE FROM wishlist
        WHERE id = ${Number(id)}
        RETURNING *;
    `;

    const isLevel = body.desired_level;
    if(!isLevel){
        return error('invalid id', 400);
    }

    if(!wishlist){
        return error('no wishlist',404);
    }

    return Response.json(wishlist, {status: 200});
}

export async function DELETE(request, { params }){
    const { id } =await params;

    if(!isValidId(id)){
        return error('invalid id', 400);
    }

    const [wishlist] = await sql`
        DELETE FROM wishlist
        WHERE id = ${Number(id)}
        RETURNING * 
    `;

    if(!wishlist){
        return error('no wishlist', 404);
    }

    return Response.json(wishlist, {status: 200});

}