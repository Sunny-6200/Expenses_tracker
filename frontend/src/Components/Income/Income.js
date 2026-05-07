import React, { useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { useGlobalContext } from '../../context/globalContext';
import { InnerLayout } from '../../styles/Layouts';
import Form from '../Form/Form';
import IncomeItem from '../IncomeItem/IncomeItem';

function Income() {
    const { incomes = [], getIncomes, deleteIncome, totalIncome } = useGlobalContext();

    useEffect(() => {
        getIncomes();
    }, [getIncomes]);

    // Memoize total income
    const total = useMemo(() => totalIncome(), [totalIncome]);

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08,
                delayChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] },
        },
        exit: {
            opacity: 0,
            y: -20,
            scale: 0.95,
            transition: { duration: 0.3 },
        },
    };

    const totalVariants = {
        hidden: { opacity: 0, y: -20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.6, ease: "easeOut" }
        },
    };

    return (
        <IncomeStyled>
            <InnerLayout>
                <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    Incomes
                </motion.h1>

                <motion.div
                    className="total-income"
                    variants={totalVariants}
                    initial="hidden"
                    animate="visible"
                >
                    Total Income: <span>₹{total}</span>
                </motion.div>

                <div className="income-content">
                    <div className="form-container">
                        <Form />
                    </div>

                    <motion.div
                        className="incomes"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <AnimatePresence mode="popLayout">
                            {incomes.length === 0 ? (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    No income records found.
                                </motion.p>
                            ) : (
                                incomes.map(({ _id, title, amount, date, category, description, type }) => (
                                    <motion.div
                                        key={_id}
                                        variants={itemVariants}
                                        exit="exit"
                                        layout
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ layout: { duration: 0.3 } }}
                                    >
                                        <IncomeItem
                                            id={_id}
                                            title={title}
                                            description={description}
                                            amount={amount}
                                            date={date}
                                            type={type}
                                            category={category}
                                            indicatorColor="var(--color-green)"
                                            deleteItem={deleteIncome}
                                        />
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </InnerLayout>
        </IncomeStyled>
    );
}

const IncomeStyled = styled.div`
    display: flex;
    flex-direction: column;
    overflow: auto;

    .total-income {
        display: flex;
        justify-content: center;
        align-items: center;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid var(--color-border);
        box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.18);
        border-radius: 20px;
        padding: 1rem;
        margin: 1rem 0;
        font-size: 2rem;
        gap: 0.5rem;
        color: var(--primary-color);

        span {
            font-size: 2.5rem;
            font-weight: 800;
            color: var(--color-green);
        }
    }

    .income-content {
        display: flex;
        gap: 2rem;
        flex-wrap: wrap;

        .form-container {
            flex: 1;
            min-width: 300px;
        }

        .incomes {
            flex: 2;
            min-width: 300px;
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
    }
`;

export default Income;
