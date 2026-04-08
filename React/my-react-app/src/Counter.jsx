import { useState } from "react";

export default function Counter(){
    const [count,setCount] = useState(0);
    
    const incrementCount = ()=>{
        setCount(count+1);
    }
    const decrementCount = ()=>{
        setCount(count-1);
    }
    return (
        <>
            <button onClick={decrementCount}>Decrement Counter</button>
            <h2>Count : {count}</h2>
            <button onClick={incrementCount}>Increment Counter</button>
        </>
    )
}