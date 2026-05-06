import mqtt from "mqtt";
let mqttClient: mqtt.MqttClient | null = null;
import { EventEmitter } from "events";
import { SensorState } from "@/types";
export const mqttEmitter = new EventEmitter();

let sensorstate : SensorState = {
  temp: 0,
  ph: 0,
  tds: 0,
  turb: 0,
  aerator: 'off',
};

export function initMQTT() {
  if (mqttClient) return mqttClient;

  mqttClient = mqtt.connect("mqtt://broker.hivemq.com:1883", {
    clientId: `nextjs_ricecooker_${Math.random().toString(16).slice(2)}`,
    reconnectPeriod: 5000,
  });

    mqttClient.on("connect", () => {
    console.log("✅ Connected to HiveMQ broker");
    mqttClient?.subscribe(
      ["lele/sensor/#"],
      { qos: 1 },
      (err) => {
        if (err) console.error("Subscribe error:", err);
        else
          console.log("Subscribed to lele/sensor/#");
      },
    );
  });

  mqttClient.on("message", (topic: string, message: Buffer) => {
    const payload = message.toString().trim();
    console.log(`[${topic}] ${payload}`);

    // client.publish("lele/sensor/suhu_air", String(waterTemp, 2).c_str());
    // client.publish("lele/sensor/ph", String(ph, 2).c_str());
    // client.publish("lele/sensor/tds", String(tds, 1).c_str());
    // client.publish("lele/sensor/turbidity", String(turbidity, 1).c_str());
    // client.publish("lele/sensor/aerator", aStatus.c_str());

    // Update raw sensor data
    if (topic === "lele/sensor/suhu_air") {
      sensorstate.temp = parseFloat(payload) || 0;
    } else if (topic === "lele/sensor/ph") {
      sensorstate.ph = parseInt(payload) || 0;
    } else if (topic === "lele/sensor/tds") {
      sensorstate.tds = parseInt(payload) || 0;
    } else if (topic === "lele/sensor/turbidity") {
      sensorstate.turb = parseFloat(payload) || 0;
    } else if (topic === "lele/sensor/aerator") {
      sensorstate.aerator = payload;
    }

    // Broadcast FULL data to ALL SSE clients
    mqttEmitter.emit("update", {
      ...sensorstate,
    });
  });

  mqttClient.on("error", (err) => console.error("MQTT Error:", err));
  
  return mqttClient;
}

export function getLatestData() {
  return {
    ...sensorstate
  };
}

