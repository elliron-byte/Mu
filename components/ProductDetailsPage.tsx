
import React, { useState } from 'react';
import { ArrowLeftIcon, RefreshIcon } from './Icons';

export type Product = {
  vip: number;
  dailyIncome: number;
  totalIncome: number;
  price: number;
  imageUrl: string;
};

interface ProductDetailsPageProps {
  product: Product;
  onClose: () => void;
  onConfirm: (product: Product) => void;
}

const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({ product, onClose, onConfirm }) => {
  const duration = 30; // As requested
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirmClick = () => {
    if (isProcessing) return;
    setIsProcessing(true);
    // Call the parent confirm handler
    onConfirm(product);
    // We don't need to set isProcessing back to false because 
    // the parent usually unmounts this component or closes the modal
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-white flex items-center p-4 border-b sticky top-0 z-10">
        <button onClick={onClose} className="p-2 -ml-2" disabled={isProcessing}>
          <ArrowLeftIcon className="w-6 h-6 text-gray-800" />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 text-center flex-grow -ml-6">Details</h1>
      </header>

      <main className="p-4 space-y-4">
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <img src={product.imageUrl} alt={`VIP${product.vip} Property`} className="w-full h-48 object-cover" />
          <div className="p-4">
            <h2 className="text-xl font-bold">VIP{product.vip}</h2>
            <p className="text-lg font-semibold text-gray-700">GHS {product.price}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 flex justify-between items-center text-center">
          <div>
            <p className="text-sm text-gray-500">Daily income(GHS)</p>
            <p className="text-xl font-bold text-[#FF5A5F]">{product.dailyIncome.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Number of Days</p>
            <p className="text-xl font-bold text-[#FF5A5F]">{duration} days</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Total income(GHS)</p>
            <p className="text-xl font-bold text-[#FF5A5F]">{product.totalIncome.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="bg-gray-100 text-gray-600 text-sm p-3 rounded-md space-y-2">
                <p>1. Each type of gold can be purchased multiple times. You can purchase multiple gold coins to generate profits.</p>
                <p>2. After purchasing gold, you will receive your rewards within 24 hours. The more gold you buy, the more rewards you will earn.</p>
            </div>
        </div>

        <div className="pt-4">
            <button 
                onClick={handleConfirmClick}
                disabled={isProcessing}
                className={`w-full text-white font-bold py-3.5 rounded-lg shadow-md transition-colors flex items-center justify-center
                    ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-[#ff7478] to-[#ff5a5f] hover:from-[#ff5a5f] hover:to-[#e04045]'}
                `}>
                {isProcessing ? (
                    <>
                        <RefreshIcon className="w-5 h-5 animate-spin mr-2" />
                        Processing...
                    </>
                ) : (
                    'Confirm'
                )}
            </button>
        </div>
      </main>
    </div>
  );
};

export default ProductDetailsPage;
