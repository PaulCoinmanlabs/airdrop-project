import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const GenesisPassModule = buildModule("GenesisPassModule", (m) => {
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const baseUri = m.getParameter("baseUri", "https://api.example.com/metadata/{id}.json");
  const startTime = m.getParameter("startTime", currentTimestamp);
  const oneDayInSeconds = 24 * 60 * 60;
  const endTime = m.getParameter("endTime", currentTimestamp + oneDayInSeconds);

  const genesisPass = m.contract("GenesisPass", [baseUri, startTime, endTime]);

  return { genesisPass };
});

export default GenesisPassModule;