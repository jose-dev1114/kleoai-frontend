import * as React from "react";
import {
  Tooltip,
  Box,
  ChakraProvider,
  PlacementWithLogical,
} from "@chakra-ui/react";

/* eslint-disable react/display-name */
const CustomCard = React.forwardRef<any, any>(({ children, ...rest }, ref) => (
  <Box ref={ref} {...rest}>
    {children}
  </Box>
));

export const TooltipCustom: React.FC<{
  children: React.ReactNode;
  label: string;
  placement?: PlacementWithLogical;
  margin?: string;
  disable?: boolean;
}> = ({ children, label, placement = "top", margin = "-2px 0px", disable }) => {
  return (
    <ChakraProvider>
      <Tooltip
        opacity={disable ? "0" : "1"}
        label={label.trim()}
        placement={placement}
        bg={"#030712"}
        p={"2px 10px"}
        borderRadius={"6px"}
        boxShadow={
          "0px 2px 4px -2px rgba(0, 0, 0, 0.10), 0px 4px 6px -1px rgba(0, 0, 0, 0.10)"
        }
        margin={margin}
      >
        <CustomCard>{children}</CustomCard>
      </Tooltip>
    </ChakraProvider>
  );
};
