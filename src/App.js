import { BrowserRouter, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./screens/Home/Home";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useReducer } from "react";
import MyUserReducer from "./reducers/MyUserReducer";
import { MyDispatchContext, MyUserContext, MyCartContext } from "./configs/Contexts";
import Login from "./screens/User/Login";
import Register from "./screens/User/Register";
import ChefDashboard from "./screens/Chef/ChefDashboard";
import CartReducer from "./reducers/CartReducer";
import cookies from "react-cookies";
import Cart from "./screens/Cart/Cart";
import DishDetails from "./screens/DishDetails/DishDetails";
import Reservation from "./screens/Reservation/Reservation";
import Profile from "./screens/User/Profile";
import Orders from "./screens/Order/Orders";
import Success from "./screens/Payment/Success";
import Cancel from "./screens/Payment/Cancel";

const App = () => {
  const [user, dispatch] = useReducer(MyUserReducer, cookies.load("user") || null);
  const [cartCounter, cartDispatch] = useReducer(CartReducer, cookies.load("cart") || {});

  return (
    <MyUserContext.Provider value={user}>
      <MyDispatchContext.Provider value={dispatch}>
        <MyCartContext.Provider value={{ cartCounter, cartDispatch }}>
          <BrowserRouter>
            <Header />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/chef" element={<ChefDashboard />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/dishes/:id" element={<DishDetails />} />
            <Route path="/reservation" element={<Reservation />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/success" element={<Success />} />
            <Route path="/cancel" element={<Cancel />} />
          </Routes>

          <Footer />

        </BrowserRouter>
        </MyCartContext.Provider>
      </MyDispatchContext.Provider>
    </MyUserContext.Provider>
  );
}

export default App;