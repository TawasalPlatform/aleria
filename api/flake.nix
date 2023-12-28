{
  description = "aleria flake";

  inputs = {
    # nixpkgs.url = "nixpkgs/release-23.11";
    # nixpkgs.url = "github:timothyklim/nixpkgs/release-23.11";
    # nixpkgs-unstable.url = "nixpkgs";
    nixpkgs.url = "nixpkgs/211f6adfc87da2b46f10ab309be0be8ec2e4b6de";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    with flake-utils.lib; eachSystem [ system.x86_64-linux system.aarch64-darwin ] (system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config = {
            allowUnfree = true;
            allowUnsupportedSystem = true;
            allowBroken = true;
            cudaSupport = system == system.x86_64-linux;
            cudnnSupport = system == system.x86_64-linux;
            nvidia.acceptLicense = true;
          };
          overlays = [
            (self: super: rec {
              cudaPackages = self.cudaPackages_12_2;
            })
          ];
        };
        nvidia = pkgs.linuxPackages.nvidia_dc_535;
        # nvidia = pkgs.linuxPackages.nvidia_x11;
        cudatoolkit = pkgs.cudaPackages_12_2.cudatoolkit;
        cudatoolkit_joined = with pkgs; symlinkJoin {
          name = "${cudatoolkit.name}-merged";
          paths = [
            cudatoolkit.lib
            cudatoolkit.out
            nvidia
          ];
        };
        nativeBuildInputs = with pkgs; [ cmake pkg-config ninja which ];
        py = pkgs.python3Packages;
        torch = py.torchWithCuda.overrideAttrs (old: rec {
          pname = "torch";
          name = "${pname}-${version}";
          version = "2.1.2";
          pyproject = true;
          src = pkgs.fetchFromGitHub {
            owner = "pytorch";
            repo = "pytorch";
            rev = "refs/tags/v${version}";
            fetchSubmodules = true;
            hash = "sha256-E/GQCRWBf3hYsDCCk0twaL9gkVOCEQeCvO3Va+jgIdE=";
          };
          propagatedBuildInputs = old.propagatedBuildInputs ++ lib.optionals stdenv.hostPlatform.isLinux [ cudatoolkit_joined ];
          PYTORCH_BUILD_VERSION = version;
        });
        # vllm = with pkgs; with py; buildPythonPackage rec {
        #   inherit nativeBuildInputs;

        #   pname = "vllm";
        #   version = "2.5.0";
        #   src = fetchurl {
        #     url = "https://files.pythonhosted.org/packages/1d/a7/19668dec39263f633587446e6f8d18753315b5642b4aaf7ad7d5fa477cce/vllm-0.2.5.tar.gz";
        #     sha256 = "sha256-140baNHlgf1pkuoJ1o2AGfhlUAhq121HV2m3Qblrwjo=";
        #   };
        #   propagatedBuildInputs = [ cudatoolkit_joined ];
        #   buildInputs = [ torch packaging py.ninja ];
        #   doCheck = false;
        #   dontUseCmakeConfigure = true;

        #   env.CUDA_HOME = cudatoolkit_joined;
        # };
      in
      rec {
        devShell = with pkgs; mkShell {
          inherit nativeBuildInputs;

          buildInputs = [ just python3 poetry ninja chromedriver patchelf /*vllm torch*/ ]
            ++ lib.optionals stdenv.hostPlatform.isLinux [ chromium cudatoolkit_joined ];
          #   ++ (with py; [
          #   ray
          #   fastapi
          #   uvicorn
          #   python-multipart
          #   pymupdf
          #   injector
          #   requests
          #   unstructured
          #   selenium
          #   transformers
          #   aioprometheus
          #   sentencepiece

          #   # unstructured
          #   emoji
          #   iso-639
          #   langdetect

          #   # chromadb
          #   overrides
          #   onnxruntime
          #   opentelemetry-sdk
          #   opentelemetry-exporter-otlp
          #   pandas
          #   pyarrow
          #   posthog
          #   importlib-resources
          #   pypika
          #   hnswlib
          # ]);

          LD_LIBRARY_PATH = lib.optionalString stdenv.hostPlatform.isLinux (lib.makeLibraryPath [ stdenv.cc.cc glibc cudatoolkit_joined ]);

          CUDA_PATH = lib.optionalString stdenv.hostPlatform.isLinux cudatoolkit_joined;
          TRITON_PTXAS_PATH = lib.optionalString stdenv.hostPlatform.isLinux "${cudatoolkit_joined}/bin/ptxas";
        };
        formatter = nixpkgs.legacyPackages.${system}.nixpkgs-fmt;
      });
}
