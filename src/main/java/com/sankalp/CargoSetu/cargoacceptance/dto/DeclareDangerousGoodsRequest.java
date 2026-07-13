package com.sankalp.CargoSetu.cargoacceptance.dto;

import com.sankalp.CargoSetu.cargoacceptance.enums.DGClass;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record DeclareDangerousGoodsRequest(
        @NotNull Boolean isDangerousGoods,

        // Fields below are only required when isDangerousGoods = true;
        // validated conditionally in the service layer rather than via
        // annotations, since they're legitimately optional otherwise.
        DGClass dgClass,
        String unNumber,
        String packingGroup,
        String handlingInstructions,
        String testReportReference
) {}
