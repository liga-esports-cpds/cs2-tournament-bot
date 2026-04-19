import { Rcon } from 'rcon-client';

export class RconService {
  /**
   * Connects to a specific CS2 server using its IP, port, and password.
   * We no longer store a static connection since we support multiple servers.
   */
  static async executeOnServer(host: string, port: number, password: string, command: string): Promise<string> {
    try {
      const rcon = await Rcon.connect({
        host,
        port,
        password,
      });

      const response = await rcon.send(command);
      
      // Close the connection immediately after execution to avoid holding open sockets
      await rcon.end();
      
      return response;
    } catch (error) {
      console.error(`Failed to execute command on server ${host}:${port}:`, error);
      throw error;
    }
  }
}
