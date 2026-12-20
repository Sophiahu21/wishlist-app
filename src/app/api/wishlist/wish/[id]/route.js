import _ from 'lodash';
import { sql } from '@/lib/db';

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
        SELECT * FROM wishlist WHERE id = ${wishlistid}
    `;

    if(!wishlist){
        return Response.json(
            {error: 'wishlist was not found'},
            {status: 404}
        );
    }

    return Response.json(wishlist, {status: 200});

}

export async function PATCH(request, {params}){
    const { id } = await params;
    const body = await request.json(request);

    const wishlistid = Number(id);

    if (!Number.isInteger(wishlistid) || wishlistid <= 0) {
        return Response.json(
            { error: 'Invalid id' },
            { status: 400 }
        );
    }
    
    const desire_level = body.desire_level;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json(
        { error: 'Expected a JSON object' },
        { status: 400 }
    );
    }

    const [wishlist] = await sql`
    UPDATE wishlist
    SET desire_level = ${desire_level}
    WHERE id = ${wishlistid}
    RETURNING *;
    `;


    if (!Number.isInteger(desire_level) || desire_level < 1 || desire_level > 5) {
        return Response.json(
            { error: 'Desire level must be an integer between 1 and 5' },
            { status: 400 }
        );
    }

    if (!wishlist) {
    return Response.json(
        { error: 'Wishlist item not found' },
        { status: 404 }
    );
    }

return Response.json(wishlist, { status: 200 });
}

export async function DELETE(request, { params }){
    const { id } =await params;

    const wishlistid = Number(id);

    if (!Number.isInteger(wishlistid) || wishlistid <= 0) {
        return Response.json(
            { error: 'Invalid id' },
            { status: 400 }
        );
    }

    const [wishlist] = await sql`
        DELETE FROM wishlist
        WHERE id = ${wishlistid}
        RETURNING * 
    `;

    if (!wishlist) {
    return Response.json(
        { error: 'Wishlist item not found' },
        { status: 404 }
    );
    }

    return Response.json(wishlist, {status: 200});

}