import './Logo.css';
import React from 'react';
import {Avatar, Link} from "@mui/material";
import pic from "../../images/juliobotpro.png"


const Logo = props => {
    return (
        <div className="logo">
            <Link className="linkLogo" href="https://juliobotpro.org/" underline="none" color="inherit">
                <Avatar className="icon" alt="JulioBotPro" src={pic}/>
                <div>JulioBotPro</div>
            </Link>
        </div>
    );
};

export default Logo;
