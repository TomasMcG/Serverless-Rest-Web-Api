import { useState } from "react";
import { getMovieRoles,getActor, addMovieRole  } from "./api/backend";



function App() {

  const [movieId, setMovieId] = useState("");
  const [rolesMessage, setRolesMessage] = useState("No roles fetched yet");
   const [actorId, setActorId] = useState("");

  const [actorIdSearch, setActorIdSearch] = useState("");
  const [actorMovieId, setActorMovieId] = useState("");
  const [language, setLanguage] = useState("");
  const [actorMessage, setActorMessage] = useState("No actor fetched yet");

const [postMovieId, setPostMovieId] = useState("");
const [postActorId, setPostActorId] = useState("");
const [postRoleName, setPostRoleName] = useState("");
const [postRoleDescription, setPostRoleDescription] = useState("");
const [postMessage, setPostMessage] = useState("No role added yet");
const [apiKey, setApiKey] = useState("");

   const handleGetRoles = () => {
    getMovieRoles(parseInt(movieId), actorId ? parseInt(actorId) : undefined).then((res: any) => {
      if (res) {
        setRolesMessage(JSON.stringify(res));
        console.log("Response from App Backend", res);
      }
    });
  };


    const handleGetActor = () => {
    getActor(
      parseInt(actorIdSearch),actorMovieId ? parseInt(actorMovieId) : undefined, language || undefined
    ).then((res: any) => {
      if (res) {
        setActorMessage(JSON.stringify(res));
        console.log("Response from App Backend", res);
      }
    });
  };


  const handleAddRole = () => {
  addMovieRole({
    movieId: parseInt(postMovieId),
    actorId: parseInt(postActorId),
    roleName: postRoleName,
    roleDescription: postRoleDescription,
  }, apiKey).then((res: any) => {
    if (res) {
      setPostMessage(JSON.stringify(res));
      console.log("Response from App Backend", res);
    }
  });
};

  return (
    <main className="flex flex-col items-center justify-center h-screen">
      <div className="flex flex-col items-center gap-y-4">
        <div className="inline-flex items-center gap-x-4">
    
     
        </div>
     
     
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



          <input
          style={{ color: "black" }}
          value={actorIdSearch}
          onChange={(e) => setActorIdSearch(e.target.value)}
          placeholder="Enter Actor ID"
        />
        <input
          style={{ color: "black" }}
          value={actorMovieId}
          onChange={(e) => setActorMovieId(e.target.value)}
          placeholder="Enter Movie ID (optional)"
        />
        <input
          style={{ color: "black" }}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          placeholder="Enter Language code e.g. fr (optional)"
        />
        <button onClick={handleGetActor}>Get Actor</button>
        <p>Actor: {actorMessage}</p>



        <input
          style={{ color: "black" }}
          value={postMovieId}
          onChange={(e) => setPostMovieId(e.target.value)}
          placeholder="Movie ID"
        />
        <input
          style={{ color: "black" }}
          value={postActorId}
          onChange={(e) => setPostActorId(e.target.value)}
          placeholder="Actor ID"
        />
        <input
          style={{ color: "black" }}
          value={postRoleName}
          onChange={(e) => setPostRoleName(e.target.value)}
          placeholder="Role Name"
        />
        <input
          style={{ color: "black" }}
          value={postRoleDescription}
          onChange={(e) => setPostRoleDescription(e.target.value)}
          placeholder="Role Description"
        />
        <input
          style={{ color: "black" }}
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter API Key"
        />
        <button onClick={handleAddRole}>Add Movie Role</button>
        <p>Add Role Result: {postMessage}</p>


      </div>
    </main>
  );
}

export default App;
