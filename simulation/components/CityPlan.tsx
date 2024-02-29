"use client";

import { Stage, Sprite } from '@pixi/react'

export interface Block {
  type: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const CityPlan = (plan: Block[]) => {
  return (
    <Stage
      width={500}
      height={500}
      options={{
        background: 0x012b30,
        antialias: true,
      }}
    >
      <Sprite
        image="./grass.png"
        // anchor={0.5}
        x={0}
        y={0}
        height={500}
        width={500}
      />
      {
        plan?.map((block, index) => {
          switch (block.type) {
            case 'residence':
              return (
                <Sprite
                  image="./residence.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'road':
              return (
                <Sprite
                  image="./road.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'commercial':
              return (
                <Sprite
                  image="./commercial.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'forest':
              return (
                <Sprite
                  image="./forest.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'residence2':
              return (
                <Sprite
                  image="./residence2.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'residence3':
              return (
                <Sprite
                  image="./residence3.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'commercial2':
              return (
                <Sprite
                  image="./commercial2.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
            case 'commercial3':
              return (
                <Sprite
                  image="./commercial3.png"
                  // anchor={0.5}
                  x={block.x1 * 50}
                  y={block.y1 * 50}
                  height={50}
                  width={50}
                  key={index}
                />
              )
          }
        })
      }
    </Stage>
  )
}