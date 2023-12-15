{
  description = "aleria flake";

  inputs = {
    # nixpkgs.url = "nixpkgs/release-23.11";
    nixpkgs.url = "github:timothyklim/nixpkgs/release-23.11";
    nixpkgs-unstable.url = "nixpkgs";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, nixpkgs-unstable, flake-utils }:
    with flake-utils.lib; eachSystem [ system.x86_64-linux system.aarch64-linux system.aarch64-darwin ] (system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config = {
            allowUnfree = true;
            # cudaSupport = true;
            # cudnnSupport = true;
            nvidia.acceptLicense = true;
          };
        };
        pkgs-unstable = import nixpkgs-unstable {
          inherit system;
          config = {
            allowUnfree = true;
            nvidia.acceptLicense = true;
          };
        };
        cudatoolkit = pkgs.cudaPackages_12_2.cudatoolkit;
        cudatoolkit_joined = with pkgs; symlinkJoin {
          name = "${cudatoolkit.name}-merged";
          paths = [
            cudatoolkit.lib
            cudatoolkit.out
          ];
        };
        nvidia = pkgs.linuxPackages.nvidia_dc_535;
        nativeBuildInputs = with pkgs; [ cmake pkg-config ninja ];
        py = pkgs.python3Packages;
        vllm = with pkgs; with py; buildPythonPackage rec {
          inherit nativeBuildInputs;

          pname = "vllm";
          version = "2.5.0";
          # src = fetchPypi {
          #   inherit pname version;
          #   sha256 = "1CVMKxzxiZSRX2Gnv+n2MZePSp+553D9Rq0YtOVlzC1=";
          # };
          src = fetchurl {
            url = "https://files.pythonhosted.org/packages/1d/a7/19668dec39263f633587446e6f8d18753315b5642b4aaf7ad7d5fa477cce/vllm-0.2.5.tar.gz";
            sha256 = "sha256-140baNHlgf1pkuoJ1o2AGfhlUAhq121HV2m3Qblrwjo=";
          };
          propagatedBuildInputs = [ torchWithCuda packaging cudatoolkit_joined nvidia ];
          doCheck = false;
          dontUseCmakeConfigure = true;

          CUDA_PATH = cudatoolkit_joined;
        };

        # nvidia = pkgs-unstable.linuxPackages.nvidia_x11;
      in
      rec {
        devShell = with pkgs; mkShell {
          inherit nativeBuildInputs;
          # buildInputs = [ just python3 poetry ninja cudatoolkit_joined chromedriver chromium vllm ]
          #   ++ (with py; [ ray ]);
          buildInputs = [ just python3 poetry ninja cudatoolkit_joined chromedriver chromium ];

          LD_LIBRARY_PATH = lib.makeLibraryPath [ gcc12Stdenv.cc.cc glibc cudatoolkit_joined nvidia ];
          CUDA_PATH = cudatoolkit_joined;

          TRITON_PTXAS_PATH="${cudatoolkit_joined}/bin/ptxas";
        };
        formatter = nixpkgs.legacyPackages.${system}.nixpkgs-fmt;
      });
}
