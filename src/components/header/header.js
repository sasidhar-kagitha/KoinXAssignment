import './header.css'
import logo from '../../assets/images/logo.png'


 const Header=()=>{
    return <div className="header">
        <div className="logo-container">
            <img src={logo} className="logo" />
        </div>
    </div>
}

export default Header;