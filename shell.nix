{ inputs, ... }:
{
  imports = with inputs; [
    pre-commit-hooks-nix.flakeModule
    treefmt-nix.flakeModule
  ];
  perSystem =
    { pkgs, config, ... }:
    let
      disabled-lints = [ "repeated_keys" ];
    in
    {
      devShells.default = config.pre-commit.devShell;

      pre-commit.settings.enabledPackages = with pkgs; [
        bashInteractive
        poetry
      ];

      pre-commit.settings.hooks = {
        treefmt = {
          enable = true;
          package = config.treefmt.build.wrapper;
        };
      };

      treefmt = {
        projectRootFile = "flake.nix";
        programs = {
          nixfmt-rfc-style.enable = true;
          deadnix.enable = true;
          statix = {
            enable = true;
            inherit disabled-lints;
          };
        };
      };
    };
}
