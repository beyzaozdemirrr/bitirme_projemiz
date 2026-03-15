import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom'

const ShopItem = ({ shopId }) => {

    const { shops } = useSelector(state => state.shop);
    const shop = shops.find(shop => shop._id === shopId);

    if (!shop) return null;

    return (
        <Link
            className='flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 h-full'
            to={`/shop/${shop._id}`}
        >
            {/* Resim Kapsayıcısı */}
            <div className='overflow-hidden h-48 sm:h-56 lg:h-64'> 
                <img
                    className='w-full h-full object-cover hover:scale-110 transition duration-500 ease-in-out'
                    src={shop.images?.[0]}
                    alt={shop.name}
                    loading='lazy'
                />
            </div>

            {/* İçerik Kapsayıcısı */}
            <div className='p-4 flex flex-col flex-grow'>
                <p className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-1'>
                    {shop.salonType}
                </p>
                <h3 className='text-lg font-semibold text-gray-800 line-clamp-1'>
                    {shop.name}
                </h3>
                <p className='text-sm text-gray-600 mt-1'>
                    {shop.category}
                </p>
                <p className='text-sm text-gray-500 mt-auto pt-2 flex items-center italic'>
                    <span className="mr-1">📍</span> {shop.location?.text}
                </p>
            </div>
        </Link>
    );
};

export default ShopItem;