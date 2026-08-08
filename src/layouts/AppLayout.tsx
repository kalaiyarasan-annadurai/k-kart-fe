
import { ReactNode } from 'react';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/footer/Footer';

export default function AppLayout({children}:{children:ReactNode}) {
 return <><Navbar />{children}<Footer /></>;
}
