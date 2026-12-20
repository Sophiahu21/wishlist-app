import _ from 'lodash';
import { sql } from '@/lib/db';


export async function GET(){
    const wishlist = await sql`
        SELECT * FROM wishlist ORDER BY date_added
    `;
    const average = _.meanBy(wishlist, item => Number(item.price));
    const isBought = _.every(wishlist, 'purchased');

    return Response.json({
        average: average,
        isBought: isBought
    }, {status: 200});
}
