import { useState } from "react";
import { getMovieRoles  } from "./api/backend";

import CountBtn from "@/components/CountBtn";

function App() {

  const [movieId, setMovieId] = useState("");
  const [rolesMessage, setRolesMessage] = useState("No roles fetched yet");
   const [actorId, setActorId] = useState("");


   const handleGetRoles = () => {
    getMovieRoles(parseInt(movieId), actorId ? parseInt(actorId) : undefined).then((res: any) => {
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
    
     
        </div>
        <p>
          <CountBtn />
        </p>
     
         <input
         style={{ color: "black" }}
          value={movieId}
          onChange={(e) => setMovieId(e.target.value)}
          placeholder="Enter Movie ID"
        />
          <input
          style={{ color: "black" }}
          value={actorId}
          onChange={(e) => setActorId(e.target.value)}
          placeholder="Enter Actor ID (optional)"
        />
        <button onClick={handleGetRoles}>Get Movie Roles</button>
        <p>
          Movie Roles: {rolesMessage}</p>
      </div>
    </main>
  );
}

export default App;
