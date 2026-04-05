import { Order, Trade } from "@prisma/client";
import { prisma } from "../db";

async function findCounterOrders(order: Order) {
  if (order.type == "BUY") {
    //Find SELL. orders, sorted by price ASC (lowest first)
    return await prisma.order.findMany({
      where: {
        assetId: order.assetId,
        type: "SELL",
        status: "PENDING",
        id: { not: order.id }, //Dont match with self
      },
      orderBy: { price: "asc" },
    });
  } else {
    //Find BUY orders, sorted by price DESC (highest first)
    return await prisma.order.findMany({
      where: {
        assetId: order.assetId,
        type: "BUY",
        status: "PENDING",
        id: { not: order.id },
      },

      orderBy: { price: "desc" },
    });
  }
}

//Check If Orders Can Match
function canMatch(buyOrder: Order, sellOrder: Order): boolean {
  // BUY@$60 matches SELL@$55? YES (buyer willing to pay more)
  // BUY@$50 matches SELL@$55? NO (buyer won't pay enough)

  return BigInt(buyOrder.price) >= BigInt(sellOrder.price);
}

// Calculate Match Quantity
function calculateMatchQuantity(qty1: string, qty2: string) {
  // If BUY wants 100, SELL has 80, match 80
  // If BUY wants 100, SELL has 200, match 100
  const min = BigInt(qty1) < BigInt(qty2) ? BigInt(qty1) : BigInt(qty2);
  return min.toString();
}

//Create Trade
async function createTrade(
  buyOrder: Order,
  sellOrder: Order,
  quantity: string,
  executionPrice: string, // Usually the maker's price
) {
  const trade = await prisma.trade.create({
    data: {
      assetId: buyOrder.assetId,
      buyOrderId: buyOrder.id,
      sellOrderId: sellOrder.id,
      quantity,
      price: executionPrice,
    },
  });

  return trade;
}

//Update Balances After Trade
async function settleTradeBalances(
  trade: Trade,
  buyOrder: Order,
  sellOrder: Order,
) {
  try {
    const tradeQuantity = BigInt(trade.quantity);
    const tradePrice = BigInt(trade.price);
    const totalPayment = tradeQuantity * tradePrice;

    // Find stablecoin (TRG) FIRST
    const stablecoin = await prisma.asset.findUnique({
      where: { symbol: "TRG" },
    });

    if (!stablecoin) {
      throw new Error("Stablecoin not configured");
    }

    console.log(
      `💰 Settlement: BUY ${tradeQuantity} @ $${tradePrice} = ${totalPayment} total`,
    );
    console.log(
      `   Buyer ID: ${buyOrder.userId}, Seller ID: ${sellOrder.userId}`,
    );
    console.log(`   Stablecoin ID: ${stablecoin.id}`);

    // ===== BUYER UPDATES =====
    // Buyer gets: +traded asset, -stablecoin payment

    console.log(`   📤 Updating buyer traded asset (${trade.assetId})`);
    // Update buyer's traded asset balance (e.g., CLV, ROO)
    const buyerAssetBalance = await prisma.platformBalance.findUnique({
      where: {
        userId_assetId: {
          userId: buyOrder.userId,
          assetId: trade.assetId,
        },
      },
    });

    console.log(
      `   Current buyer asset balance: ${buyerAssetBalance?.balance}`,
    );
    await prisma.platformBalance.update({
      where: {
        userId_assetId: {
          userId: buyOrder.userId,
          assetId: trade.assetId,
        },
      },
      data: {
        balance: (
          BigInt(buyerAssetBalance?.balance || "0") + tradeQuantity
        ).toString(),
      },
    });
    console.log(`   ✓ Buyer asset updated`);

    console.log(`   📤 Updating buyer stablecoin`);
    // Update buyer's stablecoin balance (TRG)
    const buyerStablecoinBalance = await prisma.platformBalance.findUnique({
      where: {
        userId_assetId: {
          userId: buyOrder.userId,
          assetId: stablecoin.id,
        },
      },
    });

    console.log(
      `   Current buyer stablecoin: balance=${buyerStablecoinBalance?.balance}, reserved=${buyerStablecoinBalance?.reserved}`,
    );
    await prisma.platformBalance.update({
      where: {
        userId_assetId: {
          userId: buyOrder.userId,
          assetId: stablecoin.id,
        },
      },
      data: {
        balance: (
          BigInt(buyerStablecoinBalance?.balance || "0") - totalPayment
        ).toString(),
        reserved: (
          BigInt(buyerStablecoinBalance?.reserved || "0") - totalPayment
        ).toString(),
      },
    });
    console.log(`   ✓ Buyer stablecoin updated`);

    // ===== SELLER UPDATES =====
    // Seller gives: -traded asset, +stablecoin payment

    console.log(`   📥 Updating seller traded asset`);
    // Update seller's traded asset balance
    const sellerAssetBalance = await prisma.platformBalance.findUnique({
      where: {
        userId_assetId: {
          userId: sellOrder.userId,
          assetId: trade.assetId,
        },
      },
    });

    console.log(
      `   Current seller asset balance: ${sellerAssetBalance?.balance}`,
    );
    await prisma.platformBalance.update({
      where: {
        userId_assetId: {
          userId: sellOrder.userId,
          assetId: trade.assetId,
        },
      },
      data: {
        balance: (
          BigInt(sellerAssetBalance?.balance || "0") - tradeQuantity
        ).toString(),
        reserved: (
          BigInt(sellerAssetBalance?.reserved || "0") - tradeQuantity
        ).toString(),
      },
    });
    console.log(`   ✓ Seller asset updated`);

    console.log(`   📥 Updating seller stablecoin`);
    // Update seller's stablecoin balance (TRG)
    const sellerStablecoinBalance = await prisma.platformBalance.findUnique({
      where: {
        userId_assetId: {
          userId: sellOrder.userId,
          assetId: stablecoin.id,
        },
      },
    });

    console.log(
      `   Current seller stablecoin: ${sellerStablecoinBalance?.balance}`,
    );
    await prisma.platformBalance.update({
      where: {
        userId_assetId: {
          userId: sellOrder.userId,
          assetId: stablecoin.id,
        },
      },
      data: {
        balance: (
          BigInt(sellerStablecoinBalance?.balance || "0") + totalPayment
        ).toString(),
      },
    });
    console.log(`   ✓ Seller stablecoin updated`);
    console.log(`✅ Settlement complete!`);
  } catch (error) {
    console.error("❌ Settlement Error:", error);
    throw error;
  }
}

export { matchOrder };

//Update Order Status
async function updateOrderStatusAfterMatch(
  order: Order,
  matchedQuantity: string,
) {
  const orderQty = BigInt(order.quantity);
  const matchedQty = BigInt(matchedQuantity);
  const remaining = orderQty - matchedQty;

  const newStatus = remaining === 0n ? "FILLED" : "PARTIALLY_FILLED";

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      quantity: remaining.toString(),
      status: newStatus,
    },
  });

  return updatedOrder;
}

async function matchOrder(order: Order) {
  console.log(
    `🔄 Matching order: ${order.type} ${order.quantity} @ $${order.price}`,
  );

  // Step 1: Find counter orders
  const counterOrders = await findCounterOrders(order);
  console.log(`Found ${counterOrders.length} counter orders`);

  // Step 2: Try to match against each
  let remainingQuantity = BigInt(order.quantity);
  let currentOrder = order;

  for (let counterOrder of counterOrders) {
    if (remainingQuantity <= 0n) break;

    // Check if prices match
    const matches = canMatch(
      order.type === "BUY" ? currentOrder : counterOrder,
      order.type === "SELL" ? currentOrder : counterOrder,
    );

    if (!matches) {
      console.log(
        `No price match: ${order.type} @ $${currentOrder.price} vs $${counterOrder.price}`,
      );
      continue;
    }

    // Calculate match
    const matchQty = calculateMatchQuantity(
      remainingQuantity.toString(),
      BigInt(counterOrder.quantity) > 0n ? counterOrder.quantity : "0",
    );
    const matchQtyBig = BigInt(matchQty);

    if (matchQtyBig <= 0n) continue;

    console.log(`✓ Match found: ${matchQty} units`);

    // Determine buyer and seller
    const buyOrder = order.type === "BUY" ? currentOrder : counterOrder;
    const sellOrder = order.type === "SELL" ? currentOrder : counterOrder;

    // Create trade
    const trade = await createTrade(
      buyOrder,
      sellOrder,
      matchQty,
      counterOrder.price, // Taker pays maker's price
    );
    console.log(
      `✓ Trade created: ID=${trade.id}, Quantity=${trade.quantity}, Price=${trade.price}`,
    );
    console.log(`  Details: ${JSON.stringify(trade, null, 2)}`);

    // Update balances
    await settleTradeBalances(trade, buyOrder, sellOrder);

    // Update order status
    currentOrder = await updateOrderStatusAfterMatch(currentOrder, matchQty);
    console.log(
      `✓ Main order updated: ID=${currentOrder.id}, Status=${currentOrder.status}, Remaining=${currentOrder.quantity}`,
    );
    console.log(`  Details: ${JSON.stringify(currentOrder, null, 2)}`);
    counterOrder = await updateOrderStatusAfterMatch(counterOrder, matchQty);
    console.log(
      `✓ Counter order updated: ID=${counterOrder.id}, Status=${counterOrder.status}, Remaining=${counterOrder.quantity}`,
    );
    console.log(`  Details: ${JSON.stringify(counterOrder, null, 2)}`);

    remainingQuantity -= matchQtyBig;
  }

  console.log(
    `✓ Matching complete: Final Status=${currentOrder.status}, Remaining Qty=${currentOrder.quantity}`,
  );
  console.log(`  Final Order: ${JSON.stringify(currentOrder, null, 2)}`);
  return currentOrder;
}
