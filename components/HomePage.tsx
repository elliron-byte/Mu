
import React from 'react';
import { BellIcon, RechargeIcon, WithdrawalIcon, CustomerServiceIcon } from './Icons';
import type { Product } from './ProductDetailsPage';

const products: Product[] = [
    { vip: 1, dailyIncome: 9, totalIncome: 270, price: 60, imageUrl: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=400&auto=format&fit=crop" },
    { vip: 2, dailyIncome: 25, totalIncome: 750, price: 100, imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=400&auto=format&fit=crop" },
    { vip: 3, dailyIncome: 30, totalIncome: 900, price: 150, imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=400&auto=format&fit=crop" },
    { vip: 4, dailyIncome: 40, totalIncome: 1200, price: 200, imageUrl: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=400&auto=format&fit=crop" },
    { vip: 5, dailyIncome: 45, totalIncome: 1350, price: 400, imageUrl: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?q=80&w=400&auto=format&fit=crop" },
];

interface ProductCardProps {
    product: Product;
    onBuyClick: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onBuyClick }) => {
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <img src={product.imageUrl} alt={`VIP${product.vip} Property`} className="w-full h-32 object-cover" />
            <div className="p-4">
                <h3 className="font-bold text-lg">VIP{product.vip}</h3>
                <p className="text-sm text-gray-600">Daily income: <span className="font-semibold text-[#FF5A5F]">GHS {product.dailyIncome}</span></p>
                <p className="text-sm text-gray-600">Total income: <span className="font-semibold text-[#FF5A5F]">GHS {product.totalIncome.toLocaleString()}</span></p>
                <div className="flex justify-between items-center mt-4">
                    <p className="font-bold text-xl text-[#E04045]">GHS {product.price}</p>
                    <button 
                        onClick={() => onBuyClick(product)}
                        className="bg-gradient-to-r from-[#ff7478] to-[#ff5a5f] text-white font-bold py-2 px-6 rounded-lg hover:from-[#ff5a5f] hover:to-[#e04045] transition-all">
                        Buy
                    </button>
                </div>
            </div>
        </div>
    );
};


interface HomePageProps {
  onRechargeClick: () => void;
  onWithdrawalClick: () => void;
  onBuyClick: (product: Product) => void;
  onOpenCustomerService: () => void;
}


const HomePage: React.FC<HomePageProps> = ({ onRechargeClick, onWithdrawalClick, onBuyClick, onOpenCustomerService }) => {
  return (
    <div className="pb-20">
      <header className="p-4 flex justify-between items-center text-white bg-white/80 backdrop-blur-sm">
        <h1 className="font-semibold text-gray-800">To welcome</h1>
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-700">
            A
        </div>
      </header>

      <main className="p-4">
        <div className="rounded-lg overflow-hidden shadow-lg mb-4 bg-white">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Airbnb_Logo_B%C3%A9lo.svg/2560px-Airbnb_Logo_B%C3%A9lo.svg.png" alt="Airbnb Investment Banner" className="w-full h-auto" />
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center mb-6">
            <button onClick={onRechargeClick} className="bg-white rounded-lg shadow p-3 flex flex-col items-center justify-center w-full">
                <RechargeIcon className="w-8 h-8 text-[#FF5A5F] mb-1" />
                <span className="text-xs font-medium">Recharge</span>
            </button>
            <button onClick={onWithdrawalClick} className="bg-white rounded-lg shadow p-3 flex flex-col items-center justify-center w-full">
                <WithdrawalIcon className="w-8 h-8 text-[#FF5A5F] mb-1" />
                <span className="text-xs font-medium">Withdrawal</span>
            </button>
            <button onClick={onOpenCustomerService} className="bg-white rounded-lg shadow p-3 flex flex-col items-center justify-center w-full">
                <CustomerServiceIcon className="w-8 h-8 text-[#FF5A5F] mb-1" />
                <span className="text-xs font-medium">Customer Service</span>
            </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map(product => (
                <ProductCard key={product.vip} product={product} onBuyClick={onBuyClick} />
            ))}
        </div>

      </main>
    </div>
  );
};

export default HomePage;
