import React from 'react';
import FreshFruitSection from '../component/FreshFruitSection';

const DemoFruitsPage = () => {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
            <div style={{ padding: '2rem 1rem' }}>
                <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#1e293b' }}>
                    Demo - Fresh Fruit Section
                </h1>
                <FreshFruitSection />
            </div>
        </div>
    );
};

export default DemoFruitsPage;
