import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();

  const burgerKingdom = await prisma.restaurant.create({
    data: {
      name: 'Burger Kingdom',
      description: 'Smashed patties, brioche buns, hand-cut fries.',
      imageUrl:
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
      address: '12 Crown Street, Downtown',
    },
  });

  const sushiBay = await prisma.restaurant.create({
    data: {
      name: 'Sushi Bay',
      description: 'Daily-fresh sushi, sashimi and warm ramen.',
      imageUrl:
        'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=1200&q=80',
      address: '88 Harbor View, Marina',
    },
  });

  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: burgerKingdom.id,
        name: 'Royal Cheeseburger',
        description: 'Double smashed beef, cheddar, pickles, special sauce.',
        category: 'Burgers',
        priceCents: 1290,
        imageUrl:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: burgerKingdom.id,
        name: 'Crispy Chicken Burger',
        description: 'Buttermilk-fried chicken, slaw, sriracha mayo.',
        category: 'Burgers',
        priceCents: 1190,
        imageUrl:
          'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: burgerKingdom.id,
        name: 'Hand-Cut Fries',
        description: 'Twice-cooked, sea salt.',
        category: 'Sides',
        priceCents: 490,
        imageUrl:
          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: burgerKingdom.id,
        name: 'Onion Rings',
        description: 'Crispy beer-battered rings.',
        category: 'Sides',
        priceCents: 540,
        imageUrl:
          'https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: burgerKingdom.id,
        name: 'Vanilla Milkshake',
        description: 'Real vanilla bean, whipped cream.',
        category: 'Drinks',
        priceCents: 590,
        imageUrl:
          'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80',
      },
    ],
  });

  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: sushiBay.id,
        name: 'Salmon Nigiri (6 pcs)',
        description: 'Fresh Atlantic salmon over seasoned rice.',
        category: 'Sushi',
        priceCents: 1490,
        imageUrl:
          'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: sushiBay.id,
        name: 'Spicy Tuna Roll',
        description: 'Tuna, sriracha mayo, cucumber, scallion.',
        category: 'Sushi',
        priceCents: 1290,
        imageUrl:
          'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: sushiBay.id,
        name: 'Tonkotsu Ramen',
        description: 'Rich pork bone broth, chashu, soft egg.',
        category: 'Ramen',
        priceCents: 1690,
        imageUrl:
          'https://images.unsplash.com/photo-1623341214825-9f4f963727da?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: sushiBay.id,
        name: 'Edamame',
        description: 'Steamed soy pods, sea salt.',
        category: 'Sides',
        priceCents: 490,
        imageUrl:
          'https://images.unsplash.com/photo-1542990253-0b8be57d2bcd?auto=format&fit=crop&w=800&q=80',
      },
      {
        restaurantId: sushiBay.id,
        name: 'Matcha Latte',
        description: 'Ceremonial-grade matcha, oat milk.',
        category: 'Drinks',
        priceCents: 590,
        imageUrl:
          'https://images.unsplash.com/photo-1545665225-b23b99e4d45e?auto=format&fit=crop&w=800&q=80',
      },
    ],
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
