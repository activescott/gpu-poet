import {
  buildGpuFilterConfigs,
  buildListingFilterConfigs,
  getGpuFieldValue,
  getListingFieldValue,
  getShopListingFieldValue,
} from "./gpuFilterConfig"

describe("PCIe generation filter", () => {
  it("offers known generations and Unknown", () => {
    const gpuConfig = buildGpuFilterConfigs([]).find(
      (config) => config.name === "pcieGeneration",
    )
    const listingConfig = buildListingFilterConfigs().find(
      (config) => config.name === "pcieGeneration",
    )

    expect(gpuConfig).toMatchObject({
      displayName: "PCIe Version",
      options: [
        { value: "3", label: "PCIe 3.0" },
        { value: "4", label: "PCIe 4.0" },
        { value: "5", label: "PCIe 5.0" },
        { value: "6", label: "PCIe 6.0" },
        { value: "unknown", label: "Unknown" },
      ],
    })
    expect(listingConfig).toMatchObject(gpuConfig!)
  })

  it("groups missing PCIe values under Unknown", () => {
    expect(
      getGpuFieldValue(
        { gpu: { pcieGeneration: 4 } } as never,
        "pcieGeneration",
      ),
    ).toBe(4)
    expect(
      getGpuFieldValue(
        { gpu: { pcieGeneration: null } } as never,
        "pcieGeneration",
      ),
    ).toBe("unknown")
    expect(
      getListingFieldValue(
        { item: { gpu: { pcieGeneration: null } } } as never,
        "pcieGeneration",
      ),
    ).toBe("unknown")
    expect(
      getShopListingFieldValue(
        { specs: { pcieGeneration: null } } as never,
        "pcieGeneration",
      ),
    ).toBe("unknown")
  })
})
