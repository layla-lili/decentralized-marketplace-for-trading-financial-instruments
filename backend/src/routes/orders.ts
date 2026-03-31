//Create orders, list orders, cancel

import express  from "express";
import { prisma } from "../db";
import { error } from "node:console";

const router = express.Router();

//create BUY/SELL order
router.post("/", async (req, res) => {
    try {
        const { userAddress, assetSymbol, type, quantity, price } = req.body;

        //1.validate inputs
        if (!userAddress || !assetSymbol || !type || !quantity || !price) {
            return res.status(400).json({ error: "Missing required field"});
        }

        if (!['BUY', 'SELL'].includes(type)) {
            return res.status(400).json({ error: 'Type must ne BUY or SELL'});
        }

        if(Number(quantity) <= 0 || Number(price) <= 0){
            return res.status(400).json({   
                error: 'Quantity and price must be > 0'});
        }
        
        //2.Find user
        const user = await prisma.user.findUnique({
            where: { address: userAddress }
        });

        if (!user) {
            return res.status(404).json({
                error: 'user not found'
            });
        }
        
        //3. Find asset
        const asset = await prisma.asset.findUnique({
            where: { symbol: assetSymbol   } 
            });
             
            if (!asset) {
                return res.status(404).json({ error: 'Asset not found' });
            }

            //4. For BUY orders, check user has enough balance
            if (type === 'BUY'){
                const balance = await prisma.platformBalance.findUnique({
                    where: {
                        userId_assetId : {
                            userId: user.id,
                            assetId: asset.id
                        }
                    }
                });

                const available = 
                BigInt(balance?.balance || '0') -
                BigInt(balance?.reserved || '0');
                   if (available < BigInt(quantity)){
                    return res.status(400).json({error: 'Insuffcient balance'});

                   }
            }

            //5. Create order
            const order = await prisma.order.create({
                data: {
                    userId: user.id,
                    assetId: asset.id,
                    type,
                    quantity,
                    price,
                    status: 'PENDING'
                }
            })

            res.status(201).json(order);


        
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: 'Error creating order'})
        
    }
})

//List open orders
router.get( "/:symbol", async (req, res) => {
    try {
        const { symbol } = req.params;
        const asset = await prisma.asset.findUnique({
            where: { symbol }
        });
        if (!asset) {
            return res.status(404).json({ error: 'Asset not found'});
        }

        //2. Get all PENDING orders for this asset
        const orders = await prisma.order.findMany({
            where: {
                assetId: asset.id,
                status: "PENDING"
            },
            include: {
                user: {
                    select: { address: true,
                        legalName: true}},
                    },

            orderBy: { createdAt: 'desc'}

        })
        

        res.json({ Symbol, orders});
        
    } catch (error) {
        console.error('Error fetching orders:',
            error
        );
        res.status(500).json({
             error: 'Error fetching orders'
        })
        
    }
})

//order book(top bids/asks)
router.get('/:symbol/book', async (req, res) =>{
    try {
        const { symbol } = req.params;

        //. Find asset
        const asset = await prisma.asset.findUnique({
            where: {symbol}
        });
        if (!asset) {
            return res.status(404).json({ error: 'Asset not found'});
        }

        // 2. Get best BUY orders (highest price first)
        const bids = await prisma.order.findMany({
            where: {
                assetId: asset.id,
                type: 'BUY',
                status: 'PENDING'
            },
            select: {
                price: true,
                quantity: true,
                user:  {select: { address: true}}
            },
            orderBy: { price: 'desc'},
            take: 10
        });

        //3. Get best SELL orders (lowes price first)
        const asks = await prisma.order.findMany({
            where: {
                assetId:  asset.id,
                type: 'SELL',
                status: 'PENDING'
            },
            select: {
                price: true,
                quantity: true,
                user: { select: { address: true}}
            },
            orderBy: { price: 'asc'},
            take: 10
        });

        res.json({ symbol, bids, asks});
    } catch(error){
        console.error('Error fetching order book:', error);
        res.status(500).json({ error: 'Error fetching order book'});
    }
})


//cancel order
router.post('/:orderId/cancel', async (req, res)=>{
    try {
        const { orderId } = req.params;
        const { userAddress } = req.body;

        //1. Find user
        const user = await prisma.user.findUnique({
            where: {address: userAddress }
        });

        if (!user){
            return res.status(404).json({
                error: 'User not found'});
        }

        //2. Find order
        const order = await prisma.order.findUnique({
            where: {id: orderId}
        });
        if (!order){
            return res.status(404).json({ error: 'Order not found'});
        }
        //3. check user owns this order
        if (order.userId !== user.id){
            return res.status(403).json({ error: 'Unauthorized'})
        }

        //4.check order is still pending
        if (order.status !== 'PENDING'){
            return res.status(400).json({ error: `Cannot cancel ${order.status} order`});
        }

        //5. Cancell order
        const Cancelled = await prisma.order.update({
            where: { id: orderId},
            data: { status: 'CANCELLED' },
        })

        res.json(Cancelled);
        
    } catch (error) {
        console.error('Error cancelling order:', error);
        res.status(500).json({ error: 'Error cancelling order'})
    }
})


export {router as ordersRouter };


