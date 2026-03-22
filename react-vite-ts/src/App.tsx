import { useEffect, useState } from "react";
import { getBackendEndpoint,getMovieRoles  } from "./api/backend";

import CountBtn from "@/components/CountBtn";
import ReactSVG from "@/assets/react.svg";

function App() {
  const [message, setMessage] = useState("No response from backend API");
  const [movieId, setMovieId] = useState("");
  const [rolesMessage, setRolesMessage] = useState("No roles fetched yet");

  useEffect(() => {
    getBackendEndpoint().then((res: any) => {
      if (res) { 
        setMessage(res.message)
        console.log("Response from App Backend", res);
      }
    });
  }, []);

   const handleGetRoles = () => {
    getMovieRoles(parseInt(movieId)).then((res: any) => {
      if (res) {
        setRolesMessage(JSON.stringify(res));
        console.log("Response from App Backend", res);
      }
    });
  };

  return (
    <main className="flex flex-col items-center justify-center h-screen">
      <div className="flex flex-col items-center gap-y-4">
        <div className="inline-flex items-center gap-x-4">
          <img src={ReactSVG} alt="React Logo" className="w-32" />
          <span className="text-6xl">+</span>
          <img src={"/vite.svg"} alt="Vite Logo" className="w-32" />
        </div>
        <p>
          <CountBtn />
        </p>
        <p>
          Backend API Message: {message}
        </p>
         <input
         style={{ color: "black" }}
          value={movieId}
          onChange={(e) => setMovieId(e.target.value)}
          placeholder="Enter Movie ID"
        />
        <button onClick={handleGetRoles}>Get Movie Roles</button>
        <p>
          Movie Roles: {rolesMessage}</p>
      </div>
    </main>
  );
}

export default App;
