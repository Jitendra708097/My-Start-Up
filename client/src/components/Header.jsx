
import { Link } from 'react-router';
import { useSelector } from 'react-redux';
import { FaUserCircle, FaSearch, FaMapMarkerAlt, FaShoppingCart } from 'react-icons/fa';

const Header = () => {
  const { items } = useSelector(state => state.cart);
  const { isAuthenticate, user } = useSelector(state => state.auth);

  return (
    <header className="sticky top-0 z-50 bg-white px-4 py-3 flex justify-between items-center border-b">
      {/* Logo */}
      <div className="flex items-center gap-4">
        <Link to="/" className="text-2xl font-extrabold text-primary tracking-tighter">
          aPniDukaan
        </Link>
        <div className="hidden sm:flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
          <FaMapMarkerAlt className="text-orange-500" />
          <span className="text-sm text-gray-600">Near you</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center bg-gray-100 rounded-full px-2 py-1 w-80">
          <FaSearch className="text-gray-400 mr-2" />
          <input aria-label="Search shops or items" placeholder="Search shops or items" className="bg-transparent outline-none w-full text-sm" />
        </div>
          {isAuthenticate ? (
          <Link to="/profile" className="text-gray-700 hover:text-primary font-medium flex items-center gap-2">
             <FaUserCircle className="text-xl" />
             <span className="hidden sm:inline">{user?.name || "User"}</span>
          </Link>
        ) : (
          <Link to="/login" className="font-bold text-gray-600 hover:text-primary">Login</Link>
        )}

        {/* Cart Icon */}
        <Link to="/cart" aria-label="Cart" className="relative text-gray-700 hover:text-primary transition">
          <FaShoppingCart size={24} />
          {items.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
              {items.length}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
};

export default Header;