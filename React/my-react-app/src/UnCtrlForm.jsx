import { useRef } from "react";

function UnCtrlForm() {
  const emailRef = useRef();

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(emailRef.current.value);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" ref={emailRef} />
      <button type="submit">Submit</button>
    </form>
  );
}

export default UnCtrlForm;