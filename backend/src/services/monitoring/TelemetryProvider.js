export class TelemetryProvider {
  async getTelemetry() {
    throw new Error("TelemetryProvider.getTelemetry must be implemented");
  }
}
